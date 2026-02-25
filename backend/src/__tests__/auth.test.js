const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

// Mock environment variables
process.env.JWT_SECRET = 'test-secret-key'
process.env.JWT_EXPIRES_IN = '1d'

// Mock Prisma Client
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => ({
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    role: {
      findUnique: jest.fn(),
    },
    division: {
      findUnique: jest.fn(),
    },
  })),
}))

describe('Auth Service', () => {
  describe('Password Hashing', () => {
    it('should hash a password correctly', async () => {
      const password = 'testPassword123'
      const hashedPassword = await bcrypt.hash(password, 10)
      
      expect(hashedPassword).toBeDefined()
      expect(hashedPassword).not.toBe(password)
      expect(await bcrypt.compare(password, hashedPassword)).toBe(true)
    })

    it('should return false for incorrect password comparison', async () => {
      const password = 'testPassword123'
      const wrongPassword = 'wrongPassword456'
      const hashedPassword = await bcrypt.hash(password, 10)
      
      expect(await bcrypt.compare(wrongPassword, hashedPassword)).toBe(false)
    })
  })

  describe('JWT Token', () => {
    it('should generate a valid JWT token', () => {
      const payload = { userId: 1, email: 'test@example.com' }
      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
      })
      
      expect(token).toBeDefined()
      expect(typeof token).toBe('string')
    })

    it('should verify a valid JWT token', () => {
      const payload = { userId: 1, email: 'test@example.com' }
      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
      })
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      
      expect(decoded.userId).toBe(payload.userId)
      expect(decoded.email).toBe(payload.email)
    })

    it('should reject an invalid JWT token', () => {
      const invalidToken = 'invalid.token.here'
      
      expect(() => {
        jwt.verify(invalidToken, process.env.JWT_SECRET)
      }).toThrow()
    })
  })
})

describe('Input Validation', () => {
  describe('Email Validation', () => {
    const isValidEmail = (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(email)
    }

    it('should validate correct email format', () => {
      expect(isValidEmail('test@example.com')).toBe(true)
      expect(isValidEmail('user.name@domain.co.id')).toBe(true)
    })

    it('should reject invalid email format', () => {
      expect(isValidEmail('invalid-email')).toBe(false)
      expect(isValidEmail('test@')).toBe(false)
      expect(isValidEmail('@domain.com')).toBe(false)
    })
  })

  describe('Password Strength', () => {
    const isStrongPassword = (password) => {
      // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/
      return passwordRegex.test(password)
    }

    it('should accept strong passwords', () => {
      expect(isStrongPassword('Password123')).toBe(true)
      expect(isStrongPassword('SecurePass1')).toBe(true)
    })

    it('should reject weak passwords', () => {
      expect(isStrongPassword('password')).toBe(false) // no uppercase, no number
      expect(isStrongPassword('PASSWORD123')).toBe(false) // no lowercase
      expect(isStrongPassword('Pass1')).toBe(false) // too short
    })
  })
})
