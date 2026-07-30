function isEmail(email) {
  return typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email)
}

function isPhone(phone) {
  return typeof phone === 'string' && /^[0-9+\-() ]{6,20}$/.test(phone)
}

function validateSignup(req, res, next) {
  const { email, password, name, famille, phone } = req.body || {}
  const errors = []

  if (!email) errors.push({ field: 'email', message: 'email is required' })
  else if (!isEmail(email)) errors.push({ field: 'email', message: 'email is invalid' })

  if (!password) errors.push({ field: 'password', message: 'password is required' })
  else if (typeof password !== 'string' || password.length < 8) errors.push({ field: 'password', message: 'password must be at least 8 characters' })

  if (name && typeof name !== 'string') errors.push({ field: 'name', message: 'name must be a string' })
  if (name && name.length > 100) errors.push({ field: 'name', message: 'name max length is 100' })

  if (famille && typeof famille !== 'string') errors.push({ field: 'famille', message: 'famille must be a string' })
  if (famille && famille.length > 100) errors.push({ field: 'famille', message: 'famille max length is 100' })

  if (phone && !isPhone(phone)) errors.push({ field: 'phone', message: 'phone number is invalid' })

  if (errors.length) return res.status(400).json({ errors })
  next()
}

function validateSignin(req, res, next) {
  const { email, password } = req.body || {}
  const errors = []

  if (!email) errors.push({ field: 'email', message: 'email is required' })
  else if (!isEmail(email)) errors.push({ field: 'email', message: 'email is invalid' })

  if (!password) errors.push({ field: 'password', message: 'password is required' })

  if (errors.length) return res.status(400).json({ errors })
  next()
}

module.exports = { validateSignup, validateSignin }
