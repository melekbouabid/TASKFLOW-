const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/auth')
const apiRoutes = require('./routes/api')

const app = express()

// Enable CORS for all origins by default. For production restrict via CORS_ORIGIN env var.
const corsOrigin = process.env.CORS_ORIGIN || '*'
app.use(cors({ origin: corsOrigin }))

app.use(express.json())

app.use('/', authRoutes)
// Mount API routes under /api
app.use('/api', apiRoutes)

app.get('/health', (req, res) => res.json({ status: 'ok' }))

module.exports = app
