# Security Audit Report

**Project:** MM-App (Member Management Application)  
**Date:** February 17, 2026  
**Auditor:** Senior Fullstack QA Engineer  
**Scope:** Frontend-Backend Integration Security

---

## Executive Summary

This security audit evaluates the frontend-backend integration of the MM-App application. The audit reveals **2 Critical**, **4 High**, **5 Medium**, and **4 Low** severity vulnerabilities. The most critical issues involve JWT token storage in localStorage (XSS vulnerable) and unrestricted CORS configuration.

### Risk Overview

| Severity | Count | Status |
|----------|-------|--------|
| 🔴 Critical | 2 | Requires Immediate Action |
| 🟠 High | 4 | Requires Prompt Action |
| 🟡 Medium | 5 | Should Be Addressed |
| 🟢 Low | 4 | Consider Fixing |

---

## 1. Security Checklist Results

### 1.1 Authentication Security

| Check | Status | Details |
|-------|--------|---------|
| JWT Implementation | ⚠️ Partial | Implemented but with security gaps |
| Password Hashing | ✅ Pass | bcrypt with 10 salt rounds |
| Password Validation | ⚠️ Weak | Only 6 char minimum, no complexity rules |
| Token Expiration | ✅ Pass | 24h access, 7d refresh |
| Refresh Token | ⚠️ Partial | Backend generates, frontend doesn't use |
| Sensitive Data Exposure | ⚠️ Issue | Token stored in localStorage |

### 1.2 API Security

| Check | Status | Details |
|-------|--------|---------|
| CORS Configuration | ❌ Fail | Wide open, no origin restriction |
| Input Validation | ⚠️ Weak | Basic presence checks only |
| SQL Injection | ✅ Pass | Prisma parameterized queries |
| XSS in Responses | ✅ Pass | JSON responses, no HTML |
| Rate Limiting | ❌ Fail | Not implemented |
| Authentication Required | ✅ Pass | Protected routes use authMiddleware |

### 1.3 Frontend Security

| Check | Status | Details |
|-------|--------|---------|
| Token Storage | ❌ Fail | localStorage - XSS vulnerable |
| Hardcoded Credentials | ✅ Pass | None found |
| Exposed Secrets | ✅ Pass | No secrets in frontend code |
| DOM-based XSS | ✅ Pass | No innerHTML/dangerouslySetInnerHTML |
| eval() Usage | ✅ Pass | Not used |

### 1.4 Data Exposure

| Check | Status | Details |
|-------|--------|---------|
| Passwords in API Response | ✅ Pass | Never returned |
| Sensitive Field Filtering | ✅ Pass | Proper select clauses |
| Error Message Leakage | ⚠️ Partial | Some stack traces possible |
| Debug Info Exposure | ⚠️ Issue | console.error logs full error |

### 1.5 CORS & Headers

| Check | Status | Details |
|-------|--------|---------|
| CORS Origin | ❌ Fail | No origin restriction |
| Helmet Security Headers | ✅ Pass | Implemented |
| Content-Type Handling | ✅ Pass | JSON properly handled |
| CSRF Protection | ❌ Fail | Not implemented |

---

## 2. Vulnerabilities Found

### 2.1 Critical Severity

#### CVE-MM-001: JWT Token Stored in localStorage

**Location:** [`frontend/src/stores/authStore.ts:106`](frontend/src/stores/authStore.ts:106)

**Description:**  
JWT access tokens are stored in localStorage using Zustand's persist middleware. localStorage is accessible to any JavaScript code running on the page, making tokens vulnerable to theft via XSS attacks.

```typescript
// Vulnerable code
persist(
  (set, get) => ({ /* state */ }),
  {
    name: 'auth-storage',
    storage: createJSONStorage(() => localStorage), // ⚠️ VULNERABLE
    partialize: (state) => ({
      user: state.user,
      token: state.token,  // Access token exposed
      isAuthenticated: state.isAuthenticated,
    }),
  }
)
```

**Impact:**  
- Attackers can steal tokens via XSS
- Full account compromise possible
- Session hijacking

**OWASP Category:** A07:2021 - Identification and Authentication Failures

**Recommendation:**  
Store tokens in httpOnly cookies set by the backend:

```javascript
// Backend - Set cookie
res.cookie('token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 24 * 60 * 60 * 1000
});
```

---

#### CVE-MM-002: Unrestricted CORS Configuration

**Location:** [`backend/src/app.js:22`](backend/src/app.js:22)

**Description:**  
CORS is enabled without any origin restrictions, allowing any domain to make requests to the API.

```javascript
// Vulnerable code
app.use(cors()); // No origin restriction - accepts requests from ANY domain
```

**Impact:**  
- Cross-origin attacks possible
- Data exfiltration via malicious websites
- CSRF attack vector

**OWASP Category:** A01:2021 - Broken Access Control

**Recommendation:**  
Configure CORS with explicit allowed origins:

```javascript
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173'],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
```

---

### 2.2 High Severity

#### CVE-MM-003: No Rate Limiting on Authentication Endpoints

**Location:** [`backend/src/app.js`](backend/src/app.js)

**Description:**  
No rate limiting is implemented on authentication endpoints, making them vulnerable to brute force attacks.

**Impact:**  
- Password guessing attacks
- Account enumeration
- Resource exhaustion

**OWASP Category:** A07:2021 - Identification and Authentication Failures

**Recommendation:**  
Implement rate limiting using express-rate-limit:

```javascript
const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many login attempts, please try again later'
});

router.post('/login', authLimiter, authController.login);
```

---

#### CVE-MM-004: Refresh Token Not Utilized

**Location:** [`frontend/src/api/index.ts:32-40`](frontend/src/api/index.ts:32-40)

**Description:**  
The backend generates refresh tokens, but the frontend:
1. Does not store the refresh token
2. Does not attempt automatic token refresh on 401
3. Immediately logs out users when token expires

```typescript
// Current behavior - immediate logout
if (error.response?.status === 401 && !originalRequest._retry) {
  originalRequest._retry = true
  useAuthStore.getState().logout()  // No refresh attempt
  window.location.href = '/login'
}
```

**Impact:**  
- Poor user experience
- Unnecessary re-authentication
- Security feature not utilized

**OWASP Category:** A07:2021 - Identification and Authentication Failures

**Recommendation:**  
Implement automatic token refresh before logging out.

---

#### CVE-MM-005: Weak Password Policy

**Location:** [`backend/src/controllers/auth.controller.js:77-79`](backend/src/controllers/auth.controller.js:77-79)

**Description:**  
Password validation only requires 6 characters minimum with no complexity requirements.

```javascript
if (newPassword.length < 6) {
  return response.error(res, 'New password must be at least 6 characters', 400);
}
```

**Impact:**  
- Weak passwords allowed
- Susceptible to dictionary attacks
- Account compromise risk

**OWASP Category:** A07:2021 - Identification and Authentication Failures

**Recommendation:**  
Implement strong password policy:

```javascript
const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
  .messages({
    'string.pattern.base': 'Password must contain uppercase, lowercase, number, and special character'
  });
```

---

#### CVE-MM-006: No CSRF Protection

**Location:** Backend Application

**Description:**  
No CSRF tokens or protection mechanism is implemented. While currently using Bearer tokens (not cookies), the recommended fix for CVE-MM-001 would require CSRF protection.

**Impact:**  
- If cookies are implemented without CSRF, cross-site request forgery possible
- State-changing operations could be triggered from malicious sites

**OWASP Category:** A01:2021 - Broken Access Control

**Recommendation:**  
Implement CSRF protection using csurf or similar:

```javascript
const csrf = require('csurf');
const csrfProtection = csrf({ cookie: { httpOnly: true, secure: true }});
app.use(csrfProtection);
```

---

### 2.3 Medium Severity

#### CVE-MM-007: No Input Validation Library Usage

**Location:** All controllers in [`backend/src/controllers/`](backend/src/controllers/)

**Description:**  
Despite Joi being installed in package.json, no structured input validation is implemented. Controllers only check for presence of required fields.

```javascript
// Current - only presence check
if (!name || !email || !password || !roleId || !divisionId) {
  return response.error(res, 'Name, email, password, roleId, and divisionId are required', 400);
}
```

**Impact:**  
- Invalid data accepted
- Potential injection vectors
- Data integrity issues

**OWASP Category:** A03:2021 - Injection

**Recommendation:**  
Implement Joi validation middleware:

```javascript
const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  // ... other fields
});

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) return response.error(res, error.details[0].message, 400);
  next();
};
```

---

#### CVE-MM-008: Error Details Logged to Console

**Location:** [`backend/src/middlewares/error.middleware.js:7`](backend/src/middlewares/error.middleware.js:7)

**Description:**  
Full error objects are logged to console, which could expose sensitive stack traces in production.

```javascript
console.error('Error:', err); // Logs full error including stack trace
```

**Impact:**  
- Information disclosure
- Stack traces may reveal internal structure
- Potential for sensitive data in error messages

**OWASP Category:** A09:2021 - Security Logging and Monitoring Failures

**Recommendation:**  
Use proper logging library with log levels:

```javascript
const logger = require('./utils/logger');
if (process.env.NODE_ENV !== 'production') {
  logger.debug('Error:', err);
} else {
  logger.error('Error:', err.message);
}
```

---

#### CVE-MM-009: Permissions Embedded in JWT

**Location:** [`backend/src/services/auth.service.js:10-23`](backend/src/services/auth.service.js:10-23)

**Description:**  
User permissions are embedded in the JWT payload. Permission changes don't take effect until token is refreshed or user re-authenticates.

```javascript
return jwt.sign(
  {
    userId: user.id,
    permissions: user.role?.permissions  // Permissions frozen until token expires
  },
  // ...
);
```

**Impact:**  
- Revoked permissions remain valid
- Delayed security policy enforcement
- Up to 24 hours for permission changes to take effect

**OWASP Category:** A01:2021 - Broken Access Control

**Recommendation:**  
Fetch permissions from database on each request or implement shorter token lifetimes with refresh.

---

#### CVE-MM-010: No Token Blacklisting

**Location:** Backend Authentication

**Description:**  
There is no mechanism to invalidate tokens before their expiration time. Logged out users' tokens remain valid until expiry.

**Impact:**  
- Stolen tokens remain valid
- No way to force logout all sessions
- Compromised accounts stay compromised

**OWASP Category:** A07:2021 - Identification and Authentication Failures

**Recommendation:**  
Implement token blacklisting using Redis:

```javascript
const blacklistToken = async (token) => {
  const decoded = jwt.decode(token);
  const ttl = decoded.exp - Math.floor(Date.now() / 1000);
  await redis.setex(`blacklist:${token}`, ttl, '1');
};
```

---

#### CVE-MM-011: Open Registration Endpoint

**Location:** [`backend/src/routes/auth.routes.js:19`](backend/src/routes/auth.routes.js:19)

**Description:**  
The registration endpoint is public, allowing anyone to create an account. The comment says "Admin only" but no middleware enforces this.

```javascript
/**
 * @route   POST /api/auth/register
 * @desc    Register new user (Public)  // Changed from Admin only
 * @access  Public
 */
router.post('/register', authController.register);  // No authMiddleware!
```

**Impact:**  
- Anyone can create accounts
- Potential for spam accounts
- Authorization bypass

**OWASP Category:** A01:2021 - Broken Access Control

**Recommendation:**  
Add authentication and authorization middleware:

```javascript
router.post('/register', authMiddleware, isAdmin, authController.register);
```

---

### 2.4 Low Severity

#### CVE-MM-012: Generic Error Messages

**Location:** [`backend/src/services/auth.service.js:93-94`](backend/src/services/auth.service.js:93-94)

**Description:**  
While generic error messages are actually good for security (prevent enumeration), they could be improved to not hint at what went wrong.

**Current:** "Invalid email or password" - Good  
**Issue:** Error for deactivated account reveals account status

```javascript
if (!user.isActive) {
  throw new Error('User account is deactivated');  // Reveals account exists
}
```

**Impact:**  
- Account enumeration possible
- Attacker knows if account exists and is active

**Recommendation:**  
Use consistent error messages:

```javascript
if (!user || !user.isActive) {
  throw new Error('Invalid credentials');
}
```

---

#### CVE-MM-013: No Login Attempt Tracking

**Location:** Backend Authentication

**Description:**  
There is no tracking of failed login attempts, making it impossible to detect or prevent brute force attacks.

**Impact:**  
- No account lockout capability
- Cannot detect attack patterns
- No automated response to attacks

**Recommendation:**  
Implement login attempt tracking:

```javascript
const trackLoginAttempt = async (email, success) => {
  await prisma.loginAttempt.create({
    data: { email, success, ipAddress: req.ip }
  });
};
```

---

#### CVE-MM-014: Default Development Configuration in .env.example

**Location:** [`backend/.env.example`](backend/.env.example)

**Description:**  
The .env.example file contains example values that could be accidentally used in production.

```env
JWT_SECRET=contohsecretkeyyangpanjanguntukjwt
DATABASE_URL=contohurlpostgresql://username:password@host:port/database
```

**Impact:**  
- Risk of weak secrets if copied
- Potential for misconfiguration

**Recommendation:**  
Add validation for required environment variables on startup:

```javascript
const requiredEnvVars = ['JWT_SECRET', 'DATABASE_URL'];
requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
});
```

---

#### CVE-MM-015: No Security Headers Validation

**Location:** [`backend/src/app.js`](backend/src/app.js)

**Description:**  
While Helmet is implemented, some security headers could be more restrictive.

**Current:** Default Helmet configuration  
**Missing:**
- Content-Security-Policy
- Strict-Transport-Security (HSTS)
- X-Content-Type-Options: nosniff (included in Helmet)

**Recommendation:**  
Enhance Helmet configuration:

```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));
```

---

## 3. OWASP Top 10 (2021) Alignment

| OWASP Category | Status | Findings |
|----------------|--------|----------|
| A01: Broken Access Control | ❌ Fail | CVE-MM-002, CVE-MM-006, CVE-MM-009, CVE-MM-011 |
| A02: Cryptographic Failures | ✅ Pass | bcrypt used, JWT standard |
| A03: Injection | ⚠️ Partial | CVE-MM-007 (No Prisma issues) |
| A04: Insecure Design | ⚠️ Partial | CVE-MM-004, CVE-MM-005 |
| A05: Security Misconfiguration | ❌ Fail | CVE-MM-002, CVE-MM-015 |
| A06: Vulnerable Components | ⚠️ Review Needed | Dependency audit recommended |
| A07: Auth Failures | ❌ Fail | CVE-MM-001, CVE-MM-003, CVE-MM-004, CVE-MM-005, CVE-MM-010 |
| A08: Software/Data Integrity | ✅ Pass | No issues found |
| A09: Logging/Monitoring | ⚠️ Partial | CVE-MM-008, CVE-MM-013 |
| A10: SSRF | ✅ Pass | Not applicable |

---

## 4. Security Architecture Diagram

```mermaid
flowchart TB
    subgraph Current State - Issues
        subgraph Frontend
            A[User Login] --> B[localStorage]
            B -->|XSS Vulnerable| C[Token Storage]
            C --> D[API Requests]
        end
        
        subgraph Backend
            E[CORS *] --> F[No Rate Limit]
            F --> G[Auth Middleware]
            G --> H[Controllers]
            H --> I[Prisma ORM]
        end
        
        D --> E
    end
    
    subgraph Issues
        J[🔴 Token in localStorage]
        K[🔴 CORS Wide Open]
        L[🟠 No Rate Limiting]
        M[🟠 No Input Validation]
    end
    
    style B fill:#ff6b6b
    style E fill:#ff6b6b
    style F fill:#ffa94d
```

---

## 5. Recommendations Summary

### Immediate Actions (Critical)

1. **Move JWT to httpOnly Cookies**
   - Implement secure cookie-based token storage
   - Add CSRF protection
   - Update frontend to use credentials: 'include'

2. **Configure CORS Properly**
   - Whitelist allowed origins
   - Enable credentials only for trusted origins
   - Remove wildcard origin

### Short-term Actions (High)

3. **Implement Rate Limiting**
   - Add express-rate-limit to auth endpoints
   - Configure progressive delays
   - Add IP-based blocking

4. **Implement Token Refresh**
   - Store and use refresh tokens
   - Auto-refresh before expiration
   - Handle refresh token rotation

5. **Strengthen Password Policy**
   - Minimum 8 characters
   - Require complexity (uppercase, lowercase, number, special)
   - Implement password strength meter

6. **Fix Registration Authorization**
   - Add authMiddleware and isAdmin to register route
   - Or implement invite-only registration

### Medium-term Actions (Medium)

7. **Add Input Validation**
   - Implement Joi validation schemas
   - Create validation middleware
   - Validate all input parameters

8. **Implement Token Blacklisting**
   - Add Redis for token blacklist
   - Invalidate tokens on logout
   - Support force logout all sessions

9. **Improve Error Handling**
   - Use proper logging library
   - Sanitize error messages in production
   - Remove stack traces from responses

10. **Fetch Permissions Dynamically**
    - Consider fetching permissions on each request
    - Or reduce token lifetime significantly

### Long-term Actions (Low)

11. **Add Login Attempt Tracking**
12. **Enhance Security Headers**
13. **Add Environment Variable Validation**
14. **Implement Security Audit Logging**

---

## 6. Testing Recommendations

### Security Testing Checklist

- [ ] **Penetration Testing** - Annual professional security assessment
- [ ] **Dependency Scanning** - Automated vulnerability scanning (npm audit, Snyk)
- [ ] **SAST** - Static Application Security Testing
- [ ] **DAST** - Dynamic Application Security Testing
- [ ] **XSS Testing** - Verify no XSS vectors exist
- [ ] **CSRF Testing** - Test cross-site request forgery
- [ ] **SQL Injection Testing** - Verify Prisma safety
- [ ] **Auth Testing** - Test authentication bypass attempts

---

## 7. Conclusion

The MM-App application has implemented several security best practices including:
- ✅ Password hashing with bcrypt
- ✅ JWT-based authentication
- ✅ Prisma ORM (prevents SQL injection)
- ✅ Helmet for security headers
- ✅ RBAC middleware

However, critical vulnerabilities exist that require immediate attention:
- 🔴 JWT tokens stored in vulnerable localStorage
- 🔴 CORS configured without origin restrictions

These issues should be addressed before production deployment. The recommended fixes are well-documented and can be implemented without major architectural changes.

---

**Report Generated:** February 17, 2026  
**Next Review:** After critical issues remediation
