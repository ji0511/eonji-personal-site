import 'dotenv/config'
import express from 'express'
import session from 'express-session'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { initializeDatabase } from './database/init.js'
import webauthnRouter from './routes/webauthn.js'

const app = express()
app.set('trust proxy', 1)
const currentDir = path.dirname(fileURLToPath(import.meta.url))
const projectDir = path.resolve(currentDir, '..')
const distDir = path.join(projectDir, 'dist')

const port = Number(process.env.PORT || 3000)
const sessionSecret = process.env.SESSION_SECRET

if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error('SESSION_SECRET은 32자 이상이어야 합니다.')
}

initializeDatabase()

app.disable('x-powered-by')
app.use(express.json({ limit: '32kb' }))

app.use(session({
  name: 'eonji.sid',
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 1000
  }
}))

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'WebAuthn portfolio server is running'
  })
})

app.use('/api', webauthnRouter)
app.use(express.static(distDir))

app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/')) {
    return res.sendFile(path.join(distDir, 'index.html'))
  }
  next()
})

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' })
})

app.use((error, req, res, next) => {
  console.error('API error:', error.message)
  res.status(400).json({ error: '요청을 처리하지 못했습니다.' })
})

app.listen(port, () => {
  console.log(`서버 실행: http://localhost:${port}`)
})
