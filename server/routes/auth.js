const express = require('express')
const router = express.Router()
const { register, login, getMe } = require('../controllers/authController')
const { verifyToken, adminOnly } = require('../middleware/auth')

// Login is public; account creation is restricted to authenticated admins.
router.post('/register', verifyToken, adminOnly, register)
router.post('/login', login)

// Protected route — token required
// verifyToken runs first, then getMe
router.get('/me', verifyToken, getMe)

module.exports = router

