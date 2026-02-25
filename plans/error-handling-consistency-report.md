# Error Handling Consistency Review Report

## Executive Summary

This report analyzes the error handling implementation between the frontend (React/TypeScript) and backend (Node.js/Express) of the MM-App application. The analysis reveals several inconsistencies and areas for improvement in error handling patterns.

---

## 1. Backend Error Response Format

### 1.1 Standard Response Structure

The backend uses a standardized response format defined in [`response.js`](backend/src/utils/response.js):

#### Success Response
```javascript
{
  success: true,
  message: string,
  data: any,
  timestamp: ISO8601 string
}
```

#### Error Response
```javascript
{
  success: false,
  message: string,
  timestamp: ISO8601 string,
  errors?: any  // Optional additional error details
}
```

#### Paginated Response
```javascript
{
  success: true,
  message: string,
  data: array,
  pagination: {
    currentPage: number,
    itemsPerPage: number,
    totalItems: number,
    totalPages: number,
    hasNextPage: boolean,
    hasPrevPage: boolean
  },
  timestamp: ISO8601 string
}
```

### 1.2 Error Middleware Handling

The [`error.middleware.js`](backend/src/middlewares/error.middleware.js) handles:

| Error Type | HTTP Code | Message |
|------------|-----------|---------|
| Prisma P2002 (Duplicate) | 409 | Duplicate entry. This record already exists. |
| Prisma P2025 (Not Found) | 404 | Record not found. |
| Prisma P2003 (FK Constraint) | 400 | Foreign key constraint failed. Related record does not exist. |
| JsonWebTokenError | 401 | Invalid token. |
| TokenExpiredError | 401 | Token expired. |
| ValidationError | 400 | Custom message from error |
| Default | 500 or custom | Internal server error or custom message |

### 1.3 Controller Error Patterns

Controllers follow two patterns:

**Pattern A: Direct Response (Validation Errors)**
```javascript
if (!email || !password) {
  return response.error(res, 'Email and password are required', 400);
}
```

**Pattern B: Pass to Middleware (Service Errors)**
```javascript
try {
  const result = await authService.login(email, password);
  return response.success(res, result, 'Login successful');
} catch (error) {
  next(error);  // Handled by error.middleware.js
}
```

---

## 2. Frontend Error Handling Mechanism

### 2.1 Axios Interceptor

The [`api/index.ts`](frontend/src/api/index.ts) implements response interception:

```typescript
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    // 401: Auto logout and redirect
    if (error.response?.status === 401 && !originalRequest._retry) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    
    // 403: Special toast message
    if (error.response?.status === 403) {
      toast.error('Access denied', { description: message })
    }
    // 500+: Generic server error
    else if (error.response?.status >= 500) {
      toast.error('Server error', { description: 'Please try again later.' })
    }
    // Other errors (400, 404, etc.)
    else if (error.response?.status !== 401) {
      toast.error('Error', { description: message })
    }
    
    return Promise.reject(error)
  }
)
```

### 2.2 React Query Hooks

Hooks in [`useAuth.ts`](frontend/src/hooks/useAuth.ts), [`useUsers.ts`](frontend/src/hooks/useUsers.ts), etc.:

- **No explicit error handling** in hooks
- Rely on axios interceptor for toast notifications
- Errors available through `mutation.isError` / `query.isError` states
- Error messages accessible via `mutation.error` / `query.error`

### 2.3 Page-Level Error Handling

Pages implement inconsistent patterns:

| Page | Error Handling | Pattern |
|------|---------------|---------|
| LoginPage | try-catch + custom message | Custom error state |
| RegisterPage | try-catch + custom message | Custom error state + toast |
| ChangePasswordPage | try-catch + custom message | Custom error state |
| UsersPage | None (mock data) | N/A |
| TasksPage | None (mock data) | N/A |

### 2.4 ErrorBoundary Component

The [`ErrorBoundary.tsx`](frontend/src/components/common/ErrorBoundary.tsx) catches React rendering errors:

```tsx
// Displays error.message directly - potential security concern
<p className="text-gray-600">
  {this.state.error?.message || 'An unexpected error occurred'}
</p>
```

---

## 3. HTTP Status Code Handling Matrix

| Status Code | Backend Source | Frontend Interceptor | Frontend Pages | Consistency |
|-------------|---------------|---------------------|----------------|-------------|
| **400 Bad Request** | Validation errors, FK constraints | Generic toast | Custom message in some pages | ⚠️ Partial |
| **401 Unauthorized** | Invalid/expired token, no token | Logout + redirect | N/A (redirected) | ✅ Good |
| **403 Forbidden** | RBAC middleware | Special toast | N/A | ✅ Good |
| **404 Not Found** | Prisma P2025, route not found | Generic toast | Dedicated page for routes | ⚠️ Partial |
| **409 Conflict** | Prisma P2002 duplicate | Generic toast | N/A | ⚠️ Partial |
| **500 Server Error** | Unhandled exceptions | Generic toast | Dedicated page available | ✅ Good |

---

## 4. Issues Found

### Critical Issues

| ID | Issue | Location | Impact |
|----|-------|----------|--------|
| C1 | **No validation error details extraction** | Frontend interceptor | Backend may return `errors` object with field-specific validation errors, but frontend only shows generic message |

### High Priority Issues

| ID | Issue | Location | Impact |
|----|-------|----------|--------|
| H1 | **Inconsistent error messages in pages** | LoginPage, RegisterPage, ChangePasswordPage | Pages override backend messages with hardcoded strings like "Invalid NIM or password" |
| H2 | **No 404-specific handling** | Frontend interceptor | 404 errors show generic "Error" toast instead of user-friendly message |
| H3 | **No 409 conflict handling** | Frontend interceptor | Duplicate entry errors not distinguished from other 400 errors |

### Medium Priority Issues

| ID | Issue | Location | Impact |
|----|-------|----------|--------|
| M1 | **Technical details exposed in ErrorBoundary** | [`ErrorBoundary.tsx`](frontend/src/components/common/ErrorBoundary.tsx:36) | `error.message` may contain sensitive stack traces or internal details |
| M2 | **No error logging service** | Frontend | Errors not logged to external service for debugging |
| M3 | **No retry mechanism** | Frontend | Transient failures not automatically retried |
| M4 | **Mock data in production pages** | UsersPage, TasksPage | No real error handling implemented |

### Low Priority Issues

| ID | Issue | Location | Impact |
|----|-------|----------|--------|
| L1 | **No error code standardization** | Backend | Error codes not included in response for frontend logic |
| L2 | **Duplicate toast notifications** | Interceptor + Pages | Some pages show both toast and inline error |
| L3 | **No internationalization support** | Both | Error messages hardcoded in English |

---

## 5. Recommendations

### 5.1 Backend Improvements

1. **Add Error Codes to Response**
   ```javascript
   // response.js
   const error = (res, message, statusCode, errors = null, errorCode = null) => {
     const response = {
       success: false,
       message,
       errorCode: errorCode || `ERR_${statusCode}`,  // Add error code
       timestamp: new Date().toISOString()
     };
     // ...
   };
   ```

2. **Standardize Service Errors**
   ```javascript
   // Create custom error class
   class AppError extends Error {
     constructor(message, statusCode, errorCode, errors) {
       super(message);
       this.statusCode = statusCode;
       this.errorCode = errorCode;
       this.errors = errors;
     }
   }
   ```

### 5.2 Frontend Improvements

1. **Enhanced Axios Interceptor**
   ```typescript
   // api/index.ts
   const getErrorMessage = (error: AxiosError): string => {
     const data = error.response?.data as any;
     
     // Check for field validation errors
     if (data?.errors && typeof data.errors === 'object') {
       return Object.values(data.errors).join(', ');
     }
     
     return data?.message || error.message || 'An unexpected error occurred';
   };

   api.interceptors.response.use(
     (response) => response.data,
     async (error) => {
       const status = error.response?.status;
       const message = getErrorMessage(error);
       
       switch (status) {
         case 400:
           toast.error('Validation Error', { description: message });
           break;
         case 401:
           // Existing 401 handling
           break;
         case 403:
           toast.error('Access Denied', { description: message });
           break;
         case 404:
           toast.error('Not Found', { description: message });
           break;
         case 409:
           toast.error('Conflict', { description: message });
           break;
         case 500:
           toast.error('Server Error', { description: 'Please try again later.' });
           break;
         default:
           toast.error('Error', { description: message });
       }
       
       return Promise.reject(error);
     }
   );
   ```

2. **Use Backend Error Messages in Pages**
   ```typescript
   // LoginPage.tsx - Improved version
   const handleLogin = async (data: LoginRequest) => {
     try {
       const response = await loginMutation.mutateAsync(data);
       // Handle success
     } catch (error) {
       // Use backend message instead of hardcoded string
       const message = error.response?.data?.message || 'Login failed';
       setError(message);
     }
   };
   ```

3. **Secure ErrorBoundary**
   ```tsx
   // ErrorBoundary.tsx
   <p className="text-gray-600">
     {/* Don't expose technical details */}
     Something went wrong. Please refresh the page or contact support.
   </p>
   ```

4. **Add Error Logging Hook**
   ```typescript
   // hooks/useErrorLogging.ts
   export function useErrorLogging() {
     const logError = (error: Error, context?: Record<string, any>) => {
       console.error('[Error]', {
         message: error.message,
         stack: error.stack,
         context,
         timestamp: new Date().toISOString()
       });
       // Send to logging service (Sentry, LogRocket, etc.)
     };
     
     return { logError };
   }
   ```

### 5.3 Consistency Checklist

- [ ] All pages use backend error messages instead of hardcoded strings
- [ ] Validation errors (400) display field-specific errors
- [ ] 401 errors trigger logout and redirect consistently
- [ ] 403 errors show permission-specific messages
- [ ] 404 errors show user-friendly not found messages
- [ ] 409 conflicts show duplicate entry warnings
- [ ] 500 errors hide technical details from users
- [ ] ErrorBoundary hides technical error messages
- [ ] All API hooks expose error states properly
- [ ] Toast notifications are consistent in style and position

---

## 6. Error Flow Diagram

```mermaid
flowchart TD
    subgraph Backend
        A[Controller] --> B{Validation Error?}
        B -->|Yes| C[response.error 400]
        B -->|No| D[Service Layer]
        D --> E{Business Error?}
        E -->|Yes| F[next error]
        E -->|No| G[response.success]
        F --> H[error.middleware.js]
        H --> I{Error Type?}
        I -->|Prisma| J[Map to HTTP code]
        I -->|JWT| K[Return 401]
        I -->|Default| L[Return 500 or custom]
    end
    
    subgraph Frontend
        M[Axios Interceptor] --> N{Status Code?}
        N -->|401| O[Logout + Redirect]
        N -->|403| P[Access Denied Toast]
        N -->|500+| Q[Server Error Toast]
        N -->|Other| R[Generic Error Toast]
        R --> S[Page Component]
        S --> T{Has try-catch?}
        T -->|Yes| U[Custom Error State]
        T -->|No| V[React Query Error State]
    end
    
    C --> M
    G --> M
    J --> M
    K --> M
    L --> M
```

---

## 7. Conclusion

The application has a solid foundation for error handling but suffers from inconsistency between the interceptor-level handling and page-level handling. The main issues are:

1. **Frontend pages override backend error messages** with hardcoded strings
2. **Validation error details are not extracted** from the backend response
3. **No differentiation** between 400, 404, and 409 status codes in the frontend
4. **Technical details may be exposed** in the ErrorBoundary component

Implementing the recommendations will improve user experience and maintain consistency across the application.
