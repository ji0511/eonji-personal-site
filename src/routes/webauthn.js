import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} from '@simplewebauthn/server'
import { db } from '../database/init.js'

const router = Router()
const rpName = process.env.RP_NAME
const rpID = process.env.RP_ID
const origin = process.env.ORIGIN
const CHALLENGE_TTL = 5 * 60 * 1000
const MAX_PASSKEYS = 2

function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: '로그인이 필요합니다.' })
  }
  next()
}

function requireRegistrationOwner(req, res, next) {
  if (!req.session.userId && !req.session.pendingUserId) {
    return res.status(401).json({ error: '계정 생성 후 등록을 진행해 주세요.' })
  }
  next()
}

function getUser(userId) {
  return db.prepare(
    'SELECT id, username, display_name FROM users WHERE id = ?'
  ).get(userId)
}

function saveChallenge(challenge, userId, purpose) {
  const now = Date.now()

  db.prepare(`
    INSERT INTO webauthn_challenges
      (challenge, user_id, purpose, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(challenge, userId, purpose, now + CHALLENGE_TTL, now)
}

function consumeChallenge(challenge, userId, purpose) {
  const now = Date.now()

  const result = db.prepare(`
    UPDATE webauthn_challenges
    SET consumed_at = ?
    WHERE challenge = ?
      AND user_id = ?
      AND purpose = ?
      AND consumed_at IS NULL
      AND expires_at > ?
  `).run(now, challenge, userId, purpose, now)

  return result.changes === 1
}

function getPasskeys(userId) {
  return db.prepare(`
    SELECT id, credential_id, public_key, counter, transports, created_at, name
    FROM passkeys
    WHERE user_id = ?
    ORDER BY id
  `).all(userId)
}


function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next)
  }
}

// 계정 생성: 데모 과제용 계정 생성 단계
router.post('/accounts', (req, res) => {
  const username = String(req.body.username || '').trim()
  const displayName = String(req.body.displayName || '').trim()

  if (!/^[a-zA-Z0-9_-]{3,30}$/.test(username)) {
    return res.status(400).json({
      error: '아이디는 영문, 숫자, _, - 조합 3~30자여야 합니다.'
    })
  }

  if (!displayName || displayName.length > 40) {
    return res.status(400).json({
      error: '표시 이름을 1~40자로 입력해 주세요.'
    })
  }

  const userId = randomUUID()

  try {
    db.prepare(`
      INSERT INTO users (id, username, display_name, created_at)
      VALUES (?, ?, ?, ?)
    `).run(userId, username, displayName, Date.now())
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: '이미 사용 중인 아이디입니다.' })
    }
    throw error
  }

  req.session.pendingUserId = userId

  res.status(201).json({
    message: '계정이 생성되었습니다.',
    user: { id: userId, username, displayName }
  })
})

// 현재 로그인 상태
// 현재 로그인 또는 패스키 등록 대기 상태
router.get('/session', (req, res) => {
  const userId = req.session.userId || req.session.pendingUserId
  const user = userId ? getUser(userId) : null

  if (!user) {
    return res.json({
      authenticated: false,
      registrationPending: false,
    })
  }

  const passkeys = getPasskeys(user.id)

  if (!req.session.userId) {
    return res.json({
      authenticated: false,
      registrationPending: true,
      user,
      passkeys: passkeys.map(key => ({
        id: key.id,
        name: key.name, createdAt: key.created_at,
      })),
    })
  }

  res.json({
    authenticated: true,
    user,
    passkeys: passkeys.map(key => ({
      id: key.id,
      name: key.name, createdAt: key.created_at,
    })),
  })
})

// 패스키 등록 옵션
router.post('/passkeys/register/options', requireRegistrationOwner, asyncRoute(async (req, res) => {
  const user = getUser(req.session.userId || req.session.pendingUserId)

  if (!user) {
    return res.status(404).json({ error: '계정을 찾을 수 없습니다.' })
  }

  const existing = getPasskeys(user.id)

  if (existing.length >= MAX_PASSKEYS) {
    return res.status(409).json({ error: '패스키는 최대 2개까지 등록할 수 있습니다.' })
  }

  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userID: new TextEncoder().encode(user.id),
    userName: user.username,
    userDisplayName: user.display_name,
    attestationType: 'none',
    excludeCredentials: existing.map(key => ({
      id: key.credential_id,
      transports: JSON.parse(key.transports)
    })),
    authenticatorSelection: {
      residentKey: 'preferred',
      userVerification: 'required'
    }
  })

  saveChallenge(options.challenge, user.id, 'registration')
  req.session.registrationChallenge = options.challenge

  res.json(options)
}))

// 패스키 등록 응답 검증
router.post('/passkeys/register/verify', requireRegistrationOwner, asyncRoute(async (req, res) => {
  const user = getUser(req.session.userId || req.session.pendingUserId)
  const challenge = req.session.registrationChallenge

  if (!user || !challenge) {
    return res.status(400).json({ error: '등록 요청이 없거나 만료되었습니다.' })
  }

  if (getPasskeys(user.id).length >= MAX_PASSKEYS) {
    return res.status(409).json({ error: '패스키는 최대 2개까지 등록할 수 있습니다.' })
  }

  if (!consumeChallenge(challenge, user.id, 'registration')) {
    delete req.session.registrationChallenge
    return res.status(400).json({ error: '챌린지가 만료되었거나 이미 사용되었습니다.' })
  }

  delete req.session.registrationChallenge

  const verification = await verifyRegistrationResponse({
    response: req.body,
    expectedChallenge: challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    requireUserVerification: true
  })

  if (!verification.verified || !verification.registrationInfo) {
    return res.status(400).json({ error: '패스키 등록 검증에 실패했습니다.' })
  }

  const info = verification.registrationInfo
  const credential = info.credential

  db.prepare(`
    INSERT INTO passkeys (
      user_id, credential_id, public_key, counter,
      transports, device_type, backed_up, created_at, name
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    user.id,
    credential.id,
    Buffer.from(credential.publicKey),
    credential.counter,
    JSON.stringify(credential.transports || []),
    info.credentialDeviceType,
    info.credentialBackedUp ? 1 : 0,
    Date.now(),
    String(req.body.passkeyName || '').trim().slice(0, 30) || `패스키 ${credential.id.slice(0, 6)}`
  )

  req.session.regenerate(error => {
    if (error) {
      return res.status(500).json({ error: '세션 생성에 실패했습니다.' })
    }

    req.session.userId = user.id

    req.session.save(saveError => {
      if (saveError) {
        return res.status(500).json({ error: '로그인 상태 저장에 실패했습니다.' })
      }

      res.json({
        verified: true,
        message: '패스키가 등록되었습니다.'
      })
    })
  })
}))

// 패스키 로그인 옵션
router.post('/passkeys/login/options', asyncRoute(async (req, res) => {
  const username = String(req.body.username || '').trim()
  const user = db.prepare(
    'SELECT id, username, display_name FROM users WHERE username = ?'
  ).get(username)

  if (!user) {
    return res.status(404).json({ error: '계정을 찾을 수 없습니다.' })
  }

  const passkeys = getPasskeys(user.id)

  if (passkeys.length === 0) {
    return res.status(400).json({ error: '등록된 패스키가 없습니다.' })
  }

  const options = await generateAuthenticationOptions({
    rpID,
    allowCredentials: passkeys.map(key => ({
      id: key.credential_id,
      transports: JSON.parse(key.transports)
    })),
    userVerification: 'required'
  })

  saveChallenge(options.challenge, user.id, 'authentication')
  req.session.authenticationChallenge = options.challenge
  req.session.authenticationUserId = user.id

  res.json(options)
}))

// 패스키 로그인 응답 검증
router.post('/passkeys/login/verify', asyncRoute(async (req, res) => {
  const challenge = req.session.authenticationChallenge
  const userId = req.session.authenticationUserId

  if (!challenge || !userId) {
    return res.status(400).json({ error: '로그인 요청이 없거나 만료되었습니다.' })
  }

  // 검증 성공 여부와 관계없이 챌린지는 재사용할 수 없도록 소비
  if (!consumeChallenge(challenge, userId, 'authentication')) {
    delete req.session.authenticationChallenge
    delete req.session.authenticationUserId
    return res.status(400).json({ error: '챌린지가 만료되었거나 이미 사용되었습니다.' })
  }

  delete req.session.authenticationChallenge
  delete req.session.authenticationUserId

  const user = getUser(userId)
  const credentialId = req.body.id

  const saved = db.prepare(`
    SELECT * FROM passkeys
    WHERE user_id = ? AND credential_id = ?
  `).get(userId, credentialId)

  if (!user || !saved) {
    return res.status(401).json({ error: '등록된 계정의 패스키가 아닙니다.' })
  }

  const verification = await verifyAuthenticationResponse({
    response: req.body,
    expectedChallenge: challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    credential: {
      id: saved.credential_id,
      publicKey: new Uint8Array(saved.public_key),
      counter: saved.counter,
      transports: JSON.parse(saved.transports)
    },
    requireUserVerification: true
  })

  if (!verification.verified) {
    return res.status(401).json({ error: '패스키 인증에 실패했습니다.' })
  }

  db.prepare(`
    UPDATE passkeys SET counter = ? WHERE id = ?
  `).run(verification.authenticationInfo.newCounter, saved.id)

  req.session.regenerate(error => {
    if (error) {
      return res.status(500).json({ error: '세션 생성에 실패했습니다.' })
    }

    req.session.userId = user.id

    req.session.save(saveError => {
      if (saveError) {
        return res.status(500).json({ error: '로그인 상태 저장에 실패했습니다.' })
      }

      res.json({
        verified: true,
        message: '패스키 로그인이 완료되었습니다.',
        user
      })
    })
  })
}))

// 패스키 삭제: 본인 계정의 패스키만 삭제, 최소 1개 유지
router.delete('/passkeys/:id', requireLogin, (req, res) => {
  const passkeys = getPasskeys(req.session.userId)
  const target = passkeys.find(key => key.id === Number(req.params.id))

  if (!target) {
    return res.status(404).json({ error: '패스키를 찾을 수 없습니다.' })
  }

  if (passkeys.length <= 1) {
    return res.status(409).json({ error: '마지막 패스키는 삭제할 수 없습니다.' })
  }

  db.prepare(
    'DELETE FROM passkeys WHERE id = ? AND user_id = ?'
  ).run(target.id, req.session.userId)

  res.json({ message: '패스키가 삭제되었습니다.' })
})

// 로그아웃
router.post('/logout', (req, res) => {
  req.session.destroy(error => {
    if (error) {
      return res.status(500).json({ error: '로그아웃에 실패했습니다.' })
    }

    res.clearCookie('eonji.sid')
    res.json({ message: '로그아웃되었습니다.' })
  })
})

function privateProfileOf(userId) {
  const user = getUser(userId)
  return {
    ownerId: user.id,
    note: '아래 항목은 과제용으로 지어낸 가상의 내용입니다.',
    items: [
      { title: '프로젝트 메모', content: `${user.username}의 가상 프로젝트 메모` },
      { title: '지원하려는 곳', content: `${user.username}의 가상 지원 목록` },
      { title: '개인 회고', content: `${user.username}의 가상 회고` }
    ]
  }
}

// 주소에 다른 계정을 적어도 무시하고 세션의 본인 자료만 반환
router.get('/private', requireLogin, (req, res) => {
  res.json({ privateProfile: privateProfileOf(req.session.userId) })
})

// 비공개 영역: 서버에서 로그인 사용자만 허용
router.get('/private/:userId', requireLogin, (req, res) => {
  if (req.params.userId !== req.session.userId) {
    return res.status(403).json({ error: '다른 계정의 정보에 접근할 수 없습니다.' })
  }

  const user = getUser(req.session.userId || req.session.pendingUserId)

  if (!user) {
    return res.status(404).json({ error: '계정을 찾을 수 없습니다.' })
  }

  res.json({
    message: '비공개 영역 접근이 허용되었습니다.',
    privateProfile: privateProfileOf(user.id)
  })
})

export default router

