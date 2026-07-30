const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { pool } = require('../db')

function generateToken(user) {
  const payload = { userId: user.id, email: user.email }
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' })
}

async function signup(req, res) {
  try {
    const { email, password, name, famille, phone } = req.body || {}
    if (!email || !password) return res.status(400).json({ error: 'email and password are required' })

    const hashed = await bcrypt.hash(password, 10)
    const insert = `INSERT INTO users (email, password, name, famille, phone) VALUES ($1,$2,$3,$4,$5) RETURNING id,email,name,famille,phone,created_at`;
    const values = [email.toLowerCase(), hashed, name || null, famille || null, phone || null]

    const result = await pool.query(insert, values)
    const user = result.rows[0]
    const token = generateToken(user)
    res.status(201).json({ user, token })
  } catch (err) {
    if (err.code === '23505') { // unique_violation
      return res.status(409).json({ error: 'Email already in use' })
    }
    console.error('Signup error', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function signin(req, res) {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) return res.status(400).json({ error: 'email and password are required' })

    const q = 'SELECT id, email, password, name, famille, phone, created_at FROM users WHERE email = $1'
    const r = await pool.query(q, [email.toLowerCase()])
    const user = r.rows[0]
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })

    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(401).json({ error: 'Invalid credentials' })

    const token = generateToken(user)
    delete user.password
    res.json({ user, token })
  } catch (err) {
    console.error('Signin error', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

module.exports = { signup, signin }
