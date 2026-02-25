# Authentication & Authorization Analysis Report

**Project:** MM-App (Member Management Application)  
**Date:** February 17, 2026  
**Analyst:** Senior Fullstack QA Engineer

---

## Executive Summary

This report analyzes the authentication and authorization implementation between the frontend (React/TypeScript) and backend (Node.js/Express) of the MM-App application. The analysis reveals several security concerns, with the most critical being the storage of JWT tokens in localStorage, making them vulnerable to XSS attacks.

---

## 1. Authentication Flow Analysis

### 1.1 Backend Authentication

#### JWT Token Generation ([`auth.service.js`](backend/src/services/auth.service.js:10-23))

```javascript
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      roleId: user.roleId,
      roleName: user.role?.roleName,
      divisionId: user.divisionId,
      permissions: user.role?.permissions
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};
```

**JWT Payload Structure:**
| Field | Type | Description |
|-------|------|-------------|
| `userId` | number | User's unique identifier |
| `email` | string | User's email address |
| `roleId` | number | User's role ID |
| `roleName` | string | User's role name |
| `divisionId` | number | User's division ID |
| `permissions` | object | Permission key-value pairs |

**Token Configuration:**
- **Access Token Expiration:** `JWT_EXPIRES_IN` (default: 24 hours)
- **Refresh Token Expiration:** `JWT_REFRESH_EXPIRES_IN` (default: 7 days)
- **Algorithm:** HS256 (default)

#### JWT Validation ([`auth.middleware.js`](backend/src/middlewares/auth.middleware.js:11-87))

```mermaid
flowchart TD
    A[Request Received] --> B{Authorization Header?}
    B -->|No| C[Return 401: No token provided]
    B -->|Yes| D{Starts with Bearer?}
    D -->|No| C
    D -->|Yes| E[Extract Token]
    E --> F{JWT Verify}
    F -->|Invalid| G[Return 401: Invalid token]
    F -->|Expired| H[Return 401: Token expired]
    F -->|Valid| I[Fetch User from DB]
    I --> J{User Exists?}
    J -->|No| K[Return 401: User not found]
    J -->|Yes| L{User Active?}
    L -->|No| M[Return 401: Account deactivated]
    L -->|Yes| N[Attach User to Request]
    N --> O[Continue to Next Middleware]
```

**Validation Steps:**
1. Check for `Authorization` header presence
2. Verify header starts with `Bearer `
3. Extract and verify JWT token
4. Fetch user from database with role and permissions
5. Verify user exists and is active
6. Attach user object to `req.user`

#### Refresh Token Implementation ([`auth.service.js`](backend/src/services/auth.service.js:253-270))

```javascript
const refreshToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { role: true }
    });
    if (!user || !user.isActive) {
      throw new Error('Invalid user');
    }
    return generateToken(user);
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};
```

### 1.2 Frontend Authentication

#### Login Flow

```mermaid
sequenceDiagram
    participant U as User
    participant L as LoginPage
    participant H as useLogin Hook
    participant A as Auth API
    participant S as Auth Store
    participant R as Router

    U->>L: Enter credentials
    L->>H: mutate credentials
    H->>A: POST /auth/login
    A->>A: Returns user + tokens
    A-->>H: Response with tokens
    H-->>L: onSuccess callback
    L->>S: login user, token
    S->>S: Persist to localStorage
    S->>R: Navigate to /dashboard
```

#### API Interceptor Setup ([`api/index.ts`](frontend/src/api/index.ts:14-56))

```typescript
// Request interceptor - adds Bearer token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - handles 401 errors
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (error.response?.status === 401 && !originalRequest._retry) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    // ... error handling
  }
)
```

---

## 2. Token Management Assessment

### 2.1 Token Storage

| Aspect | Implementation | Security Level |
|--------|----------------|----------------|
| **Storage Location** | localStorage | 🔴 **CRITICAL ISSUE** |
| **Storage Mechanism** | Zustand persist middleware | ⚠️ Medium Risk |
| **Token Format** | JWT | ✅ Good |
| **Token Transmission** | Authorization header | ✅ Good |

#### Critical Finding: localStorage Storage

**Location:** [`authStore.ts`](frontend/src/stores/authStore.ts:104-115)

```typescript
persist(
  (set, get) => ({ /* state */ }),
  {
    name: 'auth-storage',
    storage: createJSONStorage(() => localStorage), // ⚠️ SECURITY RISK
    partialize: (state) => ({
      user: state.user,
      token: state.token,
      isAuthenticated: state.isAuthenticated,
    }),
  }
)
```

**Risk:** Tokens stored in localStorage are accessible to any JavaScript code running on the page, making them vulnerable to XSS attacks. If an attacker injects malicious script, they can steal the token and impersonate the user.

### 2.2 Token Refresh Mechanism

| Component | Status | Notes |
|-----------|--------|-------|
| Backend refresh endpoint | ✅ Implemented | `POST /auth/refresh` |
| Frontend refresh API | ✅ Implemented | [`auth.api.ts`](frontend/src/api/auth.api.ts:36-38) |
| Automatic refresh on 401 | ❌ **NOT Implemented** | User is logged out instead |
| Refresh token storage | ❌ **NOT Stored** | Only access token stored |
| Refresh token usage | ❌ **NOT Used** | Never sent to backend |

**Issue:** The backend generates both access and refresh tokens, but the frontend:
1. Does not store the refresh token
2. Does not automatically attempt token refresh on 401
3. Immediately logs out the user when token expires

### 2.3 Token Expiration Handling

```mermaid
flowchart TD
    A[API Request] --> B{Token Valid?}
    B -->|Yes| C[Return Response]
    B -->|No - Expired| D[Backend Returns 401]
    D --> E[Frontend Interceptor Catches 401]
    E --> F[Logout User]
    F --> G[Redirect to /login]
    G --> H[User Must Re-login]
    
    style F fill:#ff6b6b
    style G fill:#ff6b6b
```

**Current Behavior:** No automatic token refresh - user is forced to re-authenticate.

---

## 3. Route Protection Verification

### 3.1 Protected Route Implementation ([`router/index.tsx`](frontend/src/router/index.tsx:64-81))

```typescript
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, _hasHydrated } = useAuthStore()

  // Wait for hydration to complete
  if (!_hasHydrated || isLoading) {
    return <LoadingSpinner />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
```

**Assessment:**
- ✅ Checks authentication state
- ✅ Handles Zustand hydration properly
- ✅ Shows loading state during hydration
- ✅ Redirects to login if not authenticated
- ⚠️ No role-based route protection at router level

### 3.2 Public Route Protection

```typescript
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, _hasHydrated } = useAuthStore()

  if (!_hasHydrated) {
    return <LoadingSpinner />
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
```

**Assessment:**
- ✅ Redirects authenticated users away from login/register
- ✅ Handles hydration state

### 3.3 Route Protection Summary

| Route Type | Protection | Status |
|------------|------------|--------|
| Public routes | Redirect if authenticated | ✅ Implemented |
| Protected routes | Require authentication | ✅ Implemented |
| Role-based routes | Check user role | ⚠️ Component-level only |
| Permission-based routes | Check specific permission | ⚠️ Component-level only |

---

## 4. RBAC Implementation Review

### 4.1 Backend RBAC ([`rbac.middleware.js`](backend/src/middlewares/rbac.middleware.js))

#### Permission Check

```javascript
const checkPermission = (permission) => {
  return (req, res, next) => {
    const userPermissions = req.user.permissions;
    if (userPermissions && userPermissions[permission] === true) {
      return next();
    }
    return response.error(res, 'Access denied. Insufficient permissions.', 403);
  };
};
```

#### Role Check

```javascript
const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user.role?.roleName;
    if (allowedRoles.includes(userRole)) {
      return next();
    }
    return response.error(res, 'Access denied. Role not authorized.', 403);
  };
};
```

#### Available RBAC Middlewares

| Middleware | Purpose | Usage |
|------------|---------|-------|
| `checkPermission(perm)` | Check specific permission | Fine-grained access control |
| `checkRole(...roles)` | Check one of allowed roles | Role-based access |
| `isAdmin` | Check if Admin role | Admin-only routes |
| `isOwnerOrAdmin(param)` | Owner or Admin check | Resource ownership |
| `scopeByDivision` | Division-based scoping | Ketua 1/Ketua 2 data filtering |
| `canAccessCyber` | Cyber division access | Ketua 2 + Admin only |
| `checkGrade(grade)` | Minimum grade requirement | Grade-based access |
| `checkSPStatus` | SP status check | Block SP2/SP3 users |

### 4.2 Frontend RBAC

#### Permission Store Methods ([`authStore.ts`](frontend/src/stores/authStore.ts:86-95))

```typescript
hasPermission: (permission) => {
  const { user } = get()
  return user?.permissions?.[permission] === true
},

hasRole: (roles) => {
  const { user } = get()
  if (!user) return false
  return roles.includes(user.roleName)
},
```

#### PermissionGuard Component ([`PermissionGuard.tsx`](frontend/src/components/common/PermissionGuard.tsx))

```typescript
export function PermissionGuard({
  children,
  allowedRoles,
  permission,
  fallback = null,
}: PermissionGuardProps) {
  const { user, isAuthenticated, hasRole, hasPermission } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    if (!hasRole(allowedRoles)) {
      return <>{fallback}</>;
    }
  }

  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
```

### 4.3 RBAC Flow Diagram

```mermaid
flowchart TD
    subgraph Backend
        A[Request] --> B{Auth Middleware}
        B --> C{User Authenticated?}
        C -->|No| D[401 Unauthorized]
        C -->|Yes| E{RBAC Middleware}
        E --> F{Has Permission?}
        F -->|No| G[403 Forbidden]
        F -->|Yes| H[Controller Handler]
    end
    
    subgraph Frontend
        I[Component Render] --> J{PermissionGuard}
        J --> K{Authenticated?}
        K -->|No| L[Redirect to Login]
        K -->|Yes| M{Has Role/Permission?}
        M -->|No| N[Show Fallback]
        M -->|Yes| O[Render Content]
    end
```

### 4.4 Permission Storage in JWT

**Current Implementation:** Permissions are embedded in the JWT token payload.

**Implications:**
- ✅ No additional database queries for permission checks
- ⚠️ Permissions only update on token refresh/re-issue
- ⚠️ If permissions change, user must re-login to get updated permissions

---

## 5. Issues Found

### 5.1 Critical Issues

| ID | Issue | Location | Impact |
|----|-------|----------|--------|
| C1 | **JWT stored in localStorage** | [`authStore.ts:106`](frontend/src/stores/authStore.ts:106) | Vulnerable to XSS token theft |
| C2 | **No httpOnly cookie usage** | Backend/Frontend | Tokens accessible to JavaScript |

**C1/C2 Details:**
The most critical security issue is that JWT tokens are stored in localStorage, which is accessible to any JavaScript code. If the application has any XSS vulnerabilities (through third-party libraries, user input that isn't properly sanitized, etc.), attackers can steal tokens and impersonate users.

### 5.2 High Issues

| ID | Issue | Location | Impact |
|----|-------|----------|--------|
| H1 | **No automatic token refresh** | [`api/index.ts:32-40`](frontend/src/api/index.ts:32-40) | Poor UX - forced re-login |
| H2 | **Refresh token not utilized** | Frontend | Wasted backend capability |
| H3 | **No token expiration check** | Frontend | May send expired tokens |

**H1 Details:**
When a token expires, the frontend immediately logs out the user instead of attempting to refresh the token. This creates a poor user experience, especially since the default token lifetime is 24 hours.

### 5.3 Medium Issues

| ID | Issue | Location | Impact |
|----|-------|----------|--------|
| M1 | **No role-based route protection** | [`router/index.tsx`](frontend/src/router/index.tsx) | Routes not protected by role |
| M2 | **Permissions in JWT payload** | [`auth.service.js:18`](backend/src/services/auth.service.js:18) | Delayed permission updates |
| M3 | **No CSRF protection** | Backend | Potential CSRF if cookies used |
| M4 | **No token blacklisting** | Backend | Tokens valid until expiry |

**M1 Details:**
The router only checks authentication, not authorization. Role-based protection is only at the component level using `PermissionGuard`, meaning unauthorized users can still access protected route components before being hidden.

### 5.4 Low Issues

| ID | Issue | Location | Impact |
|----|-------|----------|--------|
| L1 | **No rate limiting on auth** | Backend | Brute force vulnerability |
| L2 | **No login attempt tracking** | Backend | No account lockout |
| L3 | **Generic error messages** | [`auth.service.js:93-94`](backend/src/services/auth.service.js:93-94) | Could be more specific |

---

## 6. Recommendations

### 6.1 Critical - Token Storage Security

**Recommendation:** Move JWT storage from localStorage to httpOnly cookies.

```mermaid
flowchart LR
    subgraph Current - Insecure
        A[Backend] -->|JWT in response body| B[Frontend]
        B -->|Store in localStorage| C[localStorage]
        C -->|Vulnerable to XSS| D[Attacker]
    end
    
    subgraph Recommended - Secure
        E[Backend] -->|Set httpOnly cookie| F[Browser]
        F -->|Not accessible to JS| G[Secure Storage]
        G -->|XSS cannot access| H[Protected]
    end
```

**Implementation Steps:**
1. Backend sets token in httpOnly, secure, SameSite cookie
2. Frontend doesn't need to handle token storage
3. Credentials: 'include' in axios config
4. Implement CSRF protection

### 6.2 High - Token Refresh Implementation

**Recommendation:** Implement automatic token refresh.

```typescript
// Recommended implementation
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        // Attempt to refresh token
        const { data } = await api.post('/auth/refresh', {
          refreshToken: useAuthStore.getState().refreshToken
        })
        
        // Update token in store
        useAuthStore.getState().setToken(data.token)
        
        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${data.token}`
        return api(originalRequest)
      } catch (refreshError) {
        // Refresh failed, logout
        useAuthStore.getState().logout()
        window.location.href = '/login'
      }
    }
    
    return Promise.reject(error)
  }
)
```

### 6.3 Medium - Route-Level Authorization

**Recommendation:** Add role-based route protection.

```typescript
// Example implementation
function RoleProtectedRoute({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode
  allowedRoles: UserRole[] 
}) {
  const { hasRole, isAuthenticated } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  if (!hasRole(allowedRoles)) {
    return <Navigate to="/unauthorized" replace />
  }
  
  return <>{children}</>
}
```

### 6.4 Additional Security Recommendations

| Priority | Recommendation | Effort |
|----------|----------------|--------|
| High | Implement rate limiting on auth endpoints | Low |
| High | Add account lockout after failed attempts | Medium |
| Medium | Implement token blacklisting for logout | Medium |
| Medium | Add CSRF protection if using cookies | Low |
| Low | Log authentication events for audit | Low |
| Low | Implement device/session management | High |

---

## 7. Summary

### Security Score

| Category | Score | Notes |
|----------|-------|-------|
| Token Storage | 🔴 2/10 | localStorage is insecure |
| Token Transmission | 🟢 8/10 | Bearer header correctly used |
| Token Refresh | 🟡 4/10 | Backend supports, frontend doesn't use |
| Route Protection | 🟢 7/10 | Good auth, missing role-based |
| RBAC Implementation | 🟢 8/10 | Comprehensive backend, adequate frontend |
| Error Handling | 🟢 8/10 | Proper 401/403 handling |

### Overall Assessment: **MEDIUM RISK**

The authentication system is functionally complete but has a critical security vulnerability with localStorage token storage. The RBAC implementation is comprehensive on the backend with good frontend integration, but lacks route-level authorization.

### Priority Actions

1. **Immediate:** Migrate from localStorage to httpOnly cookies
2. **Short-term:** Implement automatic token refresh
3. **Medium-term:** Add route-level role protection
4. **Long-term:** Implement rate limiting and session management

---

*Report generated by Authentication & Authorization Analysis*
