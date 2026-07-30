require('dotenv').config()
const app = require('./app')
const { initDB } = require('./db')

const PORT = process.env.PORT || 3000

async function start() {
  try {
    await initDB()
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`)
    })
  } catch (err) {
    console.error('Failed to start server', err)
    process.exit(1)
  }
}

start()
