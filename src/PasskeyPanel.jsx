
import { useEffect, useState } from 'react'
import {
  startAuthentication,
  startRegistration,
} from '@simplewebauthn/browser'
import './PasskeyPanel.css'

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || `요청 실패 (${response.status})`)
  }

  return data
}

export default function PasskeyPanel() {
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [user, setUser] = useState(null)
  const [passkeys, setPasskeys] = useState([])
  const [privateProfile, setPrivateProfile] = useState(null)
  const [registrationPending, setRegistrationPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [passkeyName, setPasskeyName] = useState('')

  async function loadSession() {
    const data = await apiRequest('/api/session')

    setRegistrationPending(data.registrationPending === true)

    if (data.authenticated || data.registrationPending) {
      setUser(data.user)
      setPasskeys(data.passkeys || [])
      setUsername(data.user.username)

      if (data.authenticated) {
        const privateData = await apiRequest(
          `/api/private/${encodeURIComponent(data.user.id)}`
        )
        setPrivateProfile(privateData.privateProfile)
      } else {
        setPrivateProfile(null)
      }
    } else {
      setUser(null)
      setPasskeys([])
      setPrivateProfile(null)
    }
  }

  useEffect(() => {
    loadSession().catch(() => {
      setError('로그인 상태를 불러오지 못했습니다.')
    })
  }, [])

  async function registerPasskey() {
    setError('')
    setMessage('패스키 등록을 진행해 주세요.')

    const options = await apiRequest('/api/passkeys/register/options', {
      method: 'POST',
      body: JSON.stringify({}),
    })

    let credential
    try {
      credential = await startRegistration({ optionsJSON: options })
    } catch (err) {
      setMessage('')
      if (err.name === 'NotAllowedError') {
        throw new Error('패스키 등록이 취소되었거나 시간이 초과되었습니다. 패스키는 저장되지 않았습니다.')
      }
      throw err
    }

    const result = await apiRequest('/api/passkeys/register/verify', {
      method: 'POST',
      body: JSON.stringify({ ...credential, passkeyName }),
    })

    setMessage(result.message)
    setPasskeyName('')
    await loadSession()
  }

  async function retryRegistration() {
    setBusy(true)
    setError('')
    setMessage('')

    try {
      await registerPasskey()
    } catch (err) {
      setError(err.message || '패스키 등록에 실패했습니다.')
      await loadSession().catch(() => {})
    } finally {
      setBusy(false)
    }
  }

  async function createAccount(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    try {
      await apiRequest('/api/accounts', {
        method: 'POST',
        body: JSON.stringify({ username, displayName }),
      })

      await loadSession()
      setMessage('계정이 생성되었습니다. 첫 패스키를 등록해 주세요.')
      await registerPasskey()
    } catch (err) {
      setError(err.message || '계정 생성 또는 패스키 등록에 실패했습니다.')
      await loadSession().catch(() => {})
    } finally {
      setBusy(false)
    }
  }

  async function login(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    try {
      const options = await apiRequest('/api/passkeys/login/options', {
        method: 'POST',
        body: JSON.stringify({ username }),
      })

      const credential = await startAuthentication({
        optionsJSON: options,
      })

      const result = await apiRequest('/api/passkeys/login/verify', {
        method: 'POST',
        body: JSON.stringify(credential),
      })

      setMessage(result.message)
      await loadSession()
    } catch (err) {
      setError(err.message || '패스키 로그인에 실패했습니다.')
    } finally {
      setBusy(false)
    }
  }

  async function deletePasskey(id) {
    if (!window.confirm('이 패스키를 삭제할까요?')) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const result = await apiRequest(`/api/passkeys/${id}`, {
        method: 'DELETE',
      })

      setMessage(result.message)
      await loadSession()
    } catch (err) {
      setError(err.message || '패스키 삭제에 실패했습니다.')
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)
    setError('')
    setMessage('')

    try {
      const result = await apiRequest('/api/logout', {
        method: 'POST',
        body: JSON.stringify({}),
      })

      setUser(null)
      setPasskeys([])
      setPrivateProfile(null)
      setRegistrationPending(false)
      setMessage(result.message)
    } catch (err) {
      setError(err.message || '로그아웃에 실패했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section id="passkeys" className="section passkey-section">
      <p className="section-label">08 / PASSKEY SECURITY</p>
      <h2 className="section-title">패스키 인증</h2>
      <p className="section-description">
        공개 자기소개 페이지와 별도로 패스키를 이용한 인증 및
        비공개 영역 접근을 확인할 수 있습니다.
      </p>

      <div className="passkey-panel">
        {user ? (
          <>
            <div className="passkey-heading">
              <div>
                <span className="passkey-status">
                  {registrationPending ? 'REGISTRATION PENDING' : 'AUTHENTICATED'}
                </span>
                <h3>{user.display_name}님, 환영합니다.</h3>
                <p>계정 아이디: {user.username}</p>
              </div>
              <button
                type="button"
                className="passkey-button secondary"
                onClick={logout}
                disabled={busy}
              >
                로그아웃
              </button>
            </div>

            <div className="passkey-subsection">
              <h4>등록된 패스키</h4>
              {passkeys.length === 0 ? (
                <p>등록된 패스키가 없습니다.</p>
              ) : (
                <ul className="passkey-list">
                  {passkeys.map((key, index) => (
                    <li key={key.id}>
                      <span>{key.name || `패스키 ${index + 1}`}</span>
                      <span className="passkey-date">
                        {new Date(key.createdAt).toLocaleString('ko-KR')}
                      </span>
                      <button
                        type="button"
                        className="passkey-button danger"
                        onClick={() => deletePasskey(key.id)}
                        disabled={busy || passkeys.length <= 1}
                      >
                        삭제
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {passkeys.length < 2 && (
                <input
                  value={passkeyName}
                  onChange={event => setPasskeyName(event.target.value)}
                  placeholder="패스키 이름 (예: 내 휴대폰)"
                  aria-label="패스키 이름"
                  maxLength={30}
                  disabled={busy}
                />
              )}

              {passkeys.length < 2 && (
                <button
                  type="button"
                  className="passkey-button"
                  onClick={retryRegistration}
                  disabled={busy}
                >
                  {registrationPending
                    ? '첫 패스키 등록 다시 시도'
                    : '추가 패스키 등록'}
                </button>
              )}

              <p className="passkey-help">
                최대 2개까지 등록할 수 있으며 마지막 패스키는 삭제할 수 없습니다.
                패스키를 저장한 기기나 계정을 모두 잃으면 이 계정은 복구할 수 없습니다.
              </p>
            </div>

            {!registrationPending && (
              <div className="private-area">
                <span className="passkey-status">PRIVATE AREA</span>
                <h4>비공개 영역 접근 성공</h4>
                <p>{privateProfile?.note}</p>
                <ul>
                  {privateProfile?.items?.map(item => (
                    <li key={item.title}><strong>{item.title}</strong>: {item.content}</li>
                  ))}
                </ul>
                <p>서버에서 로그인 세션과 계정 소유권을 확인했습니다.</p>
              </div>
            )}
          </>
        ) : (
          <>
            <form className="passkey-form" onSubmit={createAccount}>
              <h3>새 계정 만들기</h3>
              <label htmlFor="passkey-username">아이디</label>
              <input
                id="passkey-username"
                value={username}
                onChange={event => setUsername(event.target.value)}
                placeholder="영문, 숫자, _, - 조합 3~30자"
                minLength={3}
                maxLength={30}
                pattern="[a-zA-Z0-9_-]{3,30}"
                required
                disabled={busy}
              />

              <label htmlFor="passkey-display-name">표시 이름</label>
              <input
                id="passkey-display-name"
                value={displayName}
                onChange={event => setDisplayName(event.target.value)}
                placeholder="화면에 표시할 이름"
                maxLength={40}
                required
                disabled={busy}
              />

              <label htmlFor="passkey-name">패스키 이름</label>
              <input
                id="passkey-name"
                value={passkeyName}
                onChange={event => setPasskeyName(event.target.value)}
                placeholder="예: 내 휴대폰"
                maxLength={30}
                disabled={busy}
              />

              <button
                type="submit"
                className="passkey-button"
                disabled={busy}
              >
                계정 생성 및 첫 패스키 등록
              </button>
            </form>

            <div className="passkey-divider">또는 기존 계정 로그인</div>

            <form className="passkey-form" onSubmit={login}>
              <label htmlFor="login-username">아이디</label>
              <input
                id="login-username"
                value={username}
                onChange={event => setUsername(event.target.value)}
                placeholder="등록한 계정 아이디"
                required
                disabled={busy}
              />
              <button
                type="submit"
                className="passkey-button secondary"
                disabled={busy}
              >
                패스키로 로그인
              </button>
            </form>
          </>
        )}

        {busy && <p className="passkey-message">처리 중입니다...</p>}
        {message && <p className="passkey-message success" role="status">{message}</p>}
        {error && <p className="passkey-message failure" role="alert">{error}</p>}
      </div>
    </section>
  )
}
