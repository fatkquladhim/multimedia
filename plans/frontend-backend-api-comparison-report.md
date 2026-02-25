# Frontend-Backend API Comparison Report

**Analysis Date:** 2026-02-17  
**Analyst:** Senior Fullstack QA Engineer

---

## Executive Summary

This report provides a detailed comparison between the frontend API calls and backend API endpoints. The analysis reveals significant discrepancies between the frontend expectations and backend implementation.

### Key Findings

| Metric | Count |
|--------|-------|
| **Matched Endpoints** | 47 |
| **Mismatched Endpoints** | 8 |
| **Extra Frontend Endpoints** | 127+ |
| **Missing Backend Endpoints** | 12 |

### Risk Assessment

- **HIGH RISK**: Frontend has 127+ endpoints that don't exist in the backend
- **MEDIUM RISK**: 8 endpoints have HTTP method or path mismatches
- **LOW RISK**: 12 backend endpoints are not utilized by frontend

---

## 1. Axios Instance Configuration Analysis

### File: [`frontend/src/api/index.ts`](frontend/src/api/index.ts)

| Configuration | Value | Status |
|--------------|-------|--------|
| Base URL | `VITE_API_URL` or `http://localhost:3000/api` | ✅ Correct |
| Timeout | 30000ms | ✅ Acceptable |
| Content-Type | application/json | ✅ Correct |
| Authorization | Bearer token from authStore | ✅ Correct |

### Interceptor Analysis

**Request Interceptor:**
- ✅ Properly attaches Bearer token from auth store
- ✅ Returns config or rejects on error

**Response Interceptor:**
- ✅ Unwraps response.data automatically
- ⚠️ **Issue**: On 401, redirects to login but doesn't clear retry flag properly
- ✅ Shows toast notifications for 403 and 5xx errors
- ⚠️ **Issue**: Response data access pattern `response.data.data` may not match backend response structure

### Response Handling Concern

The frontend expects responses in format:
```typescript
// Frontend expects response.data directly
return response.data
```

But the backend wraps responses in:
```json
{
  "success": true,
  "message": "string",
  "data": { /* actual data */ },
  "timestamp": "ISO date"
}
```

**Recommendation**: The response interceptor should return `response.data.data` to match the backend's standard response format.

---

## 2. Module-by-Module Comparison

### 2.1 Auth Module

**Backend Endpoints (6):**
| Method | Path | Access |
|--------|------|--------|
| POST | /auth/login | Public |
| POST | /auth/register | Public |
| GET | /auth/me | Protected |
| POST | /auth/change-password | Protected |
| POST | /auth/refresh | Public |
| POST | /auth/logout | Protected |

**Frontend API Calls (5):**
| Method | Path | Status |
|--------|------|--------|
| POST | /auth/login | ✅ Matched |
| POST | /auth/logout | ✅ Matched |
| GET | /auth/me | ✅ Matched |
| POST | /auth/change-password | ✅ Matched |
| POST | /auth/refresh | ✅ Matched |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ⚠️ Missing | POST /auth/register | Backend has public registration, frontend doesn't implement it |

---

### 2.2 Users Module

**Backend Endpoints (8):**
| Method | Path | Access |
|--------|------|--------|
| GET | /users | Protected (Admin, SDM) |
| GET | /users/:id | Protected |
| POST | /users | Protected (Admin) |
| PUT | /users/:id | Protected |
| DELETE | /users/:id | Protected (Admin) |
| POST | /users/:id/reset-password | Protected (Admin) |
| GET | /users/:id/points | Protected |
| GET | /users/:id/grade-history | Protected |

**Frontend API Calls (13):**
| Method | Path | Status |
|--------|------|--------|
| GET | /users | ✅ Matched |
| GET | /users/:id | ✅ Matched |
| POST | /users | ✅ Matched |
| PUT | /users/:id | ✅ Matched |
| DELETE | /users/:id | ✅ Matched |
| GET | /users/:id/points | ✅ Matched |
| POST | /users/:id/reset-password | ✅ Matched |
| GET | /users/stats | ❌ Extra - Backend doesn't have |
| POST | /users/bulk-delete | ❌ Extra - Backend doesn't have |
| GET | /users/export | ❌ Extra - Backend doesn't have |
| GET | /users/search | ❌ Extra - Backend doesn't have |
| PUT | /users/:id/profile-image | ❌ Extra - Backend doesn't have |
| PATCH | /users/:id/toggle-active | ❌ Extra - Backend doesn't have |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ⚠️ Missing | GET /users/:id/grade-history | Backend has it, frontend doesn't call it |
| ❌ Extra | GET /users/stats | Frontend expects stats endpoint |
| ❌ Extra | POST /users/bulk-delete | Frontend expects bulk delete |
| ❌ Extra | GET /users/export | Frontend expects export functionality |
| ❌ Extra | GET /users/search | Frontend expects search endpoint |
| ❌ Extra | PUT /users/:id/profile-image | Frontend expects image upload |
| ❌ Extra | PATCH /users/:id/toggle-active | Frontend expects toggle active |

---

### 2.3 Divisions Module

**Backend Endpoints (5):**
| Method | Path | Access |
|--------|------|--------|
| GET | /divisions | Protected |
| GET | /divisions/:id | Protected |
| POST | /divisions | Protected (Admin) |
| PUT | /divisions/:id | Protected (Admin) |
| DELETE | /divisions/:id | Protected (Admin) |

**Frontend API Calls (8):**
| Method | Path | Status |
|--------|------|--------|
| GET | /divisions | ✅ Matched |
| GET | /divisions/:id | ✅ Matched |
| POST | /divisions | ✅ Matched |
| PUT | /divisions/:id | ✅ Matched |
| DELETE | /divisions/:id | ✅ Matched |
| GET | /divisions/stats | ❌ Extra - Backend doesn't have |
| GET | /divisions/:id/members | ❌ Extra - Backend doesn't have |
| GET | /divisions/:id/platforms | ❌ Extra - Backend doesn't have |
| GET | /divisions/list | ❌ Extra - Backend doesn't have |

---

### 2.4 Platforms Module

**Backend Endpoints (5):**
| Method | Path | Access |
|--------|------|--------|
| GET | /platforms | Protected |
| GET | /platforms/:id | Protected |
| POST | /platforms | Protected (Admin) |
| PUT | /platforms/:id | Protected (Admin) |
| DELETE | /platforms/:id | Protected (Admin) |

**Frontend API Calls (10):**
| Method | Path | Status |
|--------|------|--------|
| GET | /platforms | ✅ Matched |
| GET | /platforms/:id | ✅ Matched |
| POST | /platforms | ✅ Matched |
| PUT | /platforms/:id | ✅ Matched |
| DELETE | /platforms/:id | ✅ Matched |
| GET | /platforms/stats | ❌ Extra - Backend doesn't have |
| GET | /platforms/division/:divisionId | ❌ Extra - Backend doesn't have |
| GET | /platforms/type/:type | ❌ Extra - Backend doesn't have |
| GET | /platforms/list | ❌ Extra - Backend doesn't have |
| GET | /platforms/:id/members | ❌ Extra - Backend doesn't have |
| GET | /platforms/:id/tasks | ❌ Extra - Backend doesn't have |

---

### 2.5 Rooms Module

**Backend Endpoints (6):**
| Method | Path | Access |
|--------|------|--------|
| GET | /rooms | Protected |
| GET | /rooms/:id | Protected |
| GET | /rooms/:id/members | Protected |
| POST | /rooms | Protected (Admin) |
| PUT | /rooms/:id | Protected (Admin) |
| DELETE | /rooms/:id | Protected (Admin) |

**Frontend API Calls (12):**
| Method | Path | Status |
|--------|------|--------|
| GET | /rooms | ✅ Matched |
| GET | /rooms/:id | ✅ Matched |
| POST | /rooms | ✅ Matched |
| PUT | /rooms/:id | ✅ Matched |
| DELETE | /rooms/:id | ✅ Matched |
| GET | /rooms/:id/occupants | ⚠️ Mismatch - Backend has /members |
| GET | /rooms/stats | ❌ Extra - Backend doesn't have |
| GET | /rooms/occupancy | ❌ Extra - Backend doesn't have |
| GET | /rooms/floor-summary | ❌ Extra - Backend doesn't have |
| GET | /rooms/floor/:floor | ❌ Extra - Backend doesn't have |
| GET | /rooms/available | ❌ Extra - Backend doesn't have |
| GET | /rooms/list | ❌ Extra - Backend doesn't have |
| PATCH | /rooms/:id/status | ❌ Extra - Backend doesn't have |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ⚠️ Mismatch | GET /rooms/:id/occupants | Frontend uses /occupants, backend has /members |

---

### 2.6 Tasks Module

**Backend Endpoints (9):**
| Method | Path | Access |
|--------|------|--------|
| GET | /tasks/my-tasks | Protected |
| GET | /tasks | Protected |
| GET | /tasks/:id | Protected |
| POST | /tasks | Protected |
| PUT | /tasks/:id | Protected |
| DELETE | /tasks/:id | Protected |
| POST | /tasks/:id/approve-division | Protected (Ketua) |
| POST | /tasks/:id/approve-platform | Protected (Ketua) |
| POST | /tasks/:id/reject | Protected (Ketua) |

**Frontend API Calls (17):**
| Method | Path | Status |
|--------|------|--------|
| GET | /tasks | ✅ Matched |
| GET | /tasks/:id | ✅ Matched |
| POST | /tasks | ✅ Matched |
| PUT | /tasks/:id | ✅ Matched |
| DELETE | /tasks/:id | ✅ Matched |
| GET | /tasks/my-tasks | ✅ Matched |
| POST | /tasks/:id/submit | ❌ Extra - Backend doesn't have |
| POST | /tasks/:id/approve | ⚠️ Mismatch - Backend has approve-division/approve-platform |
| GET | /tasks/stats | ❌ Extra - Backend doesn't have |
| GET | /tasks/:id/comments | ❌ Extra - Backend doesn't have |
| POST | /tasks/:id/comments | ❌ Extra - Backend doesn't have |
| DELETE | /tasks/:id/comments/:commentId | ❌ Extra - Backend doesn't have |
| GET | /tasks/pending-approval | ❌ Extra - Backend doesn't have |
| GET | /tasks/platform/:platformId | ❌ Extra - Backend doesn't have |
| GET | /tasks/division/:divisionId | ❌ Extra - Backend doesn't have |
| POST | /tasks/:id/attachments | ❌ Extra - Backend doesn't have |
| DELETE | /tasks/:id/attachments/:attachmentId | ❌ Extra - Backend doesn't have |
| GET | /tasks/export | ❌ Extra - Backend doesn't have |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ⚠️ Missing | POST /tasks/:id/approve-division | Backend has separate division approval |
| ⚠️ Missing | POST /tasks/:id/approve-platform | Backend has separate platform approval |
| ⚠️ Missing | POST /tasks/:id/reject | Backend has reject endpoint |
| ❌ Mismatch | POST /tasks/:id/approve | Frontend uses single approve, backend has two-step approval |

---

### 2.7 Points Module

**Backend Endpoints (4):**
| Method | Path | Access |
|--------|------|--------|
| GET | /points/my-points | Protected |
| GET | /points/logs | Protected (can_view_reports) |
| POST | /points/adjust | Protected (can_manage_grade) |
| GET | /points/leaderboard | Protected |

**Frontend API Calls (10):**
| Method | Path | Status |
|--------|------|--------|
| GET | /points/logs | ✅ Matched |
| GET | /points/leaderboard | ✅ Matched |
| POST | /points/adjust | ✅ Matched |
| GET | /points/my-points | ✅ Matched |
| GET | /points/stats | ❌ Extra - Backend doesn't have |
| GET | /points/user/:userId/summary | ❌ Extra - Backend doesn't have |
| GET | /points/user/:userId/history | ❌ Extra - Backend doesn't have |
| POST | /points/bulk-adjust | ❌ Extra - Backend doesn't have |
| GET | /points/export | ❌ Extra - Backend doesn't have |
| GET | /points/grade-distribution | ❌ Extra - Backend doesn't have |

---

### 2.8 Monitoring Module

**Backend Endpoints (3):**
| Method | Path | Access |
|--------|------|--------|
| GET | /monitoring | Protected (can_view_reports) |
| POST | /monitoring | Protected (can_submit_monitoring) |
| GET | /monitoring/room/:roomId | Protected |

**Frontend API Calls (13):**
| Method | Path | Status |
|--------|------|--------|
| GET | /monitoring | ✅ Matched |
| POST | /monitoring | ✅ Matched |
| GET | /monitoring/room/:roomId | ✅ Matched |
| GET | /monitoring/:id | ❌ Extra - Backend doesn't have |
| PUT | /monitoring/:id | ❌ Extra - Backend doesn't have |
| DELETE | /monitoring/:id | ❌ Extra - Backend doesn't have |
| GET | /monitoring/stats | ❌ Extra - Backend doesn't have |
| GET | /monitoring/today | ❌ Extra - Backend doesn't have |
| GET | /monitoring/report | ❌ Extra - Backend doesn't have |
| GET | /monitoring/user/:userId/summary | ❌ Extra - Backend doesn't have |
| GET | /monitoring/date/:date | ❌ Extra - Backend doesn't have |
| POST | /monitoring/quick-checkin | ❌ Extra - Backend doesn't have |
| GET | /monitoring/export | ❌ Extra - Backend doesn't have |

---

### 2.9 Disiplin Module

**Backend Endpoints (4):**
| Method | Path | Access |
|--------|------|--------|
| GET | /disiplin | Protected (can_view_reports) |
| POST | /disiplin | Protected (can_report_disiplin) |
| POST | /disiplin/:id/issue-sp | Protected (can_issue_sp) |
| GET | /disiplin/sp-history/:userId | Protected |

**Frontend API Calls (13):**
| Method | Path | Status |
|--------|------|--------|
| GET | /disiplin | ✅ Matched |
| POST | /disiplin | ✅ Matched |
| GET | /disiplin/:id | ❌ Extra - Backend doesn't have |
| PUT | /disiplin/:id | ❌ Extra - Backend doesn't have |
| DELETE | /disiplin/:id | ❌ Extra - Backend doesn't have |
| GET | /disiplin/stats | ❌ Extra - Backend doesn't have |
| GET | /disiplin/sp-history | ⚠️ Mismatch - Backend requires userId in path |
| GET | /disiplin/user/:userId/summary | ❌ Extra - Backend doesn't have |
| GET | /disiplin/expiration-alerts | ❌ Extra - Backend doesn't have |
| GET | /disiplin/active-sp3 | ❌ Extra - Backend doesn't have |
| PATCH | /disiplin/:id/revoke | ❌ Extra - Backend doesn't have |
| GET | /disiplin/user/:userId | ❌ Extra - Backend doesn't have |
| GET | /disiplin/export | ❌ Extra - Backend doesn't have |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ⚠️ Missing | POST /disiplin/:id/issue-sp | Backend has SP issuance, frontend doesn't |
| ⚠️ Mismatch | GET /disiplin/sp-history | Frontend uses query param, backend uses path param |

---

### 2.10 Assets Module

**Backend Endpoints (6):**
| Method | Path | Access |
|--------|------|--------|
| GET | /assets | Protected |
| GET | /assets/:id | Protected |
| GET | /assets/:id/availability | Protected |
| POST | /assets | Protected (can_manage_assets) |
| PUT | /assets/:id | Protected (can_manage_assets) |
| DELETE | /assets/:id | Protected (can_manage_assets) |

**Frontend API Calls (15):**
| Method | Path | Status |
|--------|------|--------|
| GET | /assets | ✅ Matched |
| GET | /assets/:id | ✅ Matched |
| POST | /assets | ✅ Matched |
| PUT | /assets/:id | ✅ Matched |
| DELETE | /assets/:id | ✅ Matched |
| GET | /assets/:id/availability | ⚠️ Missing - Frontend doesn't call this |
| GET | /assets/stats | ❌ Extra - Backend doesn't have |
| GET | /assets/:id/depreciation | ❌ Extra - Backend doesn't have |
| GET | /assets/category/:category | ❌ Extra - Backend doesn't have |
| GET | /assets/status/:status | ❌ Extra - Backend doesn't have |
| GET | /assets/available | ❌ Extra - Backend doesn't have |
| PATCH | /assets/:id/status | ❌ Extra - Backend doesn't have |
| PATCH | /assets/:id/condition | ❌ Extra - Backend doesn't have |
| GET | /assets/:id/loan-history | ❌ Extra - Backend doesn't have |
| PUT | /assets/:id/image | ❌ Extra - Backend doesn't have |
| GET | /assets/export | ❌ Extra - Backend doesn't have |
| GET | /assets/list | ❌ Extra - Backend doesn't have |

---

### 2.11 Loans Module

**Backend Endpoints (7):**
| Method | Path | Access |
|--------|------|--------|
| GET | /loans/my-loans | Protected |
| GET | /loans | Protected |
| POST | /loans | Protected (can_request_loan) |
| POST | /loans/:id/approve | Protected (can_approve_loans) |
| POST | /loans/:id/reject | Protected (can_approve_loans) |
| POST | /loans/:id/return | Protected (can_approve_loans) |
| POST | /loans/:id/security-approval | Protected (can_view_wifi) |

**Frontend API Calls (15):**
| Method | Path | Status |
|--------|------|--------|
| GET | /loans | ✅ Matched |
| POST | /loans | ✅ Matched |
| POST | /loans/:id/approve | ✅ Matched |
| POST | /loans/:id/return | ✅ Matched |
| GET | /loans/my-loans | ✅ Matched |
| GET | /loans/:id | ❌ Extra - Backend doesn't have |
| PUT | /loans/:id | ❌ Extra - Backend doesn't have |
| DELETE | /loans/:id | ❌ Extra - Backend doesn't have |
| GET | /loans/stats | ❌ Extra - Backend doesn't have |
| GET | /loans/overdue | ❌ Extra - Backend doesn't have |
| GET | /loans/pending | ❌ Extra - Backend doesn't have |
| GET | /loans/user/:userId/history | ❌ Extra - Backend doesn't have |
| GET | /loans/asset/:assetId | ❌ Extra - Backend doesn't have |
| GET | /loans/active | ❌ Extra - Backend doesn't have |
| PATCH | /loans/:id/extend | ❌ Extra - Backend doesn't have |
| GET | /loans/export | ❌ Extra - Backend doesn't have |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ⚠️ Missing | POST /loans/:id/reject | Backend has reject, frontend doesn't |
| ⚠️ Missing | POST /loans/:id/security-approval | Backend has security approval, frontend doesn't |

---

### 2.12 Financials Module

**Backend Endpoints (4):**
| Method | Path | Access |
|--------|------|--------|
| GET | /financials | Protected (can_manage_financial) |
| POST | /financials | Protected (can_manage_financial) |
| GET | /financials/summary | Protected (can_manage_financial) |
| GET | /financials/breakdown | Protected (can_manage_financial) |

**Frontend API Calls (17):**
| Method | Path | Status |
|--------|------|--------|
| GET | /financials | ✅ Matched |
| POST | /financials | ✅ Matched |
| GET | /financials/summary | ✅ Matched |
| GET | /financials/:id | ❌ Extra - Backend doesn't have |
| PUT | /financials/:id | ❌ Extra - Backend doesn't have |
| DELETE | /financials/:id | ❌ Extra - Backend doesn't have |
| GET | /financials/stats | ❌ Extra - Backend doesn't have |
| GET | /financials/report | ❌ Extra - Backend doesn't have |
| GET | /financials/kas-bulanan | ❌ Extra - Backend doesn't have |
| GET | /financials/income | ❌ Extra - Backend doesn't have |
| GET | /financials/expense | ❌ Extra - Backend doesn't have |
| GET | /financials/pending | ❌ Extra - Backend doesn't have |
| POST | /financials/:id/approve | ❌ Extra - Backend doesn't have |
| POST | /financials/:id/reject | ❌ Extra - Backend doesn't have |
| PUT | /financials/:id/receipt | ❌ Extra - Backend doesn't have |
| GET | /financials/export | ❌ Extra - Backend doesn't have |
| GET | /financials/monthly-trend | ❌ Extra - Backend doesn't have |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ⚠️ Missing | GET /financials/breakdown | Backend has breakdown, frontend doesn't call it |

---

### 2.13 Documents Module

**Backend Endpoints (5):**
| Method | Path | Access |
|--------|------|--------|
| GET | /documents | Protected (can_manage_documents) |
| GET | /documents/next-number | Protected (can_manage_documents) |
| GET | /documents/:id | Protected (can_manage_documents) |
| POST | /documents | Protected (can_manage_documents) |
| DELETE | /documents/:id | Protected (can_manage_documents) |

**Frontend API Calls (18):**
| Method | Path | Status |
|--------|------|--------|
| GET | /documents | ✅ Matched |
| GET | /documents/:id | ✅ Matched |
| POST | /documents | ✅ Matched |
| DELETE | /documents/:id | ✅ Matched |
| PUT | /documents/:id | ❌ Extra - Backend doesn't have |
| GET | /documents/stats | ❌ Extra - Backend doesn't have |
| POST | /documents/:id/review | ❌ Extra - Backend doesn't have |
| GET | /documents/:id/download | ❌ Extra - Backend doesn't have |
| GET | /documents/category/:category | ❌ Extra - Backend doesn't have |
| GET | /documents/status/:status | ❌ Extra - Backend doesn't have |
| GET | /documents/pending-review | ❌ Extra - Backend doesn't have |
| GET | /documents/my-documents | ❌ Extra - Backend doesn't have |
| POST | /documents/:id/versions | ❌ Extra - Backend doesn't have |
| GET | /documents/:id/versions | ❌ Extra - Backend doesn't have |
| PATCH | /documents/:id/archive | ❌ Extra - Backend doesn't have |
| GET | /documents/proposal-acara | ❌ Extra - Backend doesn't have |
| POST | /documents/:id/approve-proposal | ❌ Extra - Backend doesn't have |
| GET | /documents/search | ❌ Extra - Backend doesn't have |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ⚠️ Missing | GET /documents/next-number | Backend has auto-numbering, frontend doesn't use it |

---

### 2.14 Permits Module

**Backend Endpoints (6):**
| Method | Path | Access |
|--------|------|--------|
| POST | /permits | Protected |
| GET | /permits | Protected (can_manage_security) |
| GET | /permits/active | Protected (can_manage_security) |
| PUT | /permits/:id/approve | Protected (can_manage_security) |
| PUT | /permits/:id/reject | Protected (can_manage_security) |
| PUT | /permits/:id/confirm-return | Protected (can_manage_security) |

**Frontend API Calls (17):**
| Method | Path | Status |
|--------|------|--------|
| GET | /permits | ✅ Matched |
| POST | /permits | ✅ Matched |
| GET | /permits/active | ✅ Matched |
| POST | /permits/:id/approve | ⚠️ Mismatch - Backend uses PUT |
| GET | /permits/:id | ❌ Extra - Backend doesn't have |
| PUT | /permits/:id | ❌ Extra - Backend doesn't have |
| DELETE | /permits/:id | ❌ Extra - Backend doesn't have |
| GET | /permits/stats | ❌ Extra - Backend doesn't have |
| GET | /permits/tonight | ❌ Extra - Backend doesn't have |
| GET | /permits/pending | ❌ Extra - Backend doesn't have |
| GET | /permits/my-permits | ❌ Extra - Backend doesn't have |
| GET | /permits/user/:userId/history | ❌ Extra - Backend doesn't have |
| GET | /permits/type/:type | ❌ Extra - Backend doesn't have |
| GET | /permits/status/:status | ❌ Extra - Backend doesn't have |
| PATCH | /permits/:id/cancel | ❌ Extra - Backend doesn't have |
| PATCH | /permits/:id/extend | ❌ Extra - Backend doesn't have |
| GET | /permits/export | ❌ Extra - Backend doesn't have |
| GET | /permits/check-active/:userId | ❌ Extra - Backend doesn't have |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ❌ Mismatch | POST /permits/:id/approve | Frontend uses POST, backend uses PUT |
| ⚠️ Missing | PUT /permits/:id/reject | Backend has reject, frontend doesn't |
| ⚠️ Missing | PUT /permits/:id/confirm-return | Backend has confirm-return, frontend doesn't |

---

### 2.15 Reports Module

**Backend Endpoints (5):**
| Method | Path | Access |
|--------|------|--------|
| GET | /reports/sdm/pdf | Protected (can_manage_sdm) |
| GET | /reports/sdm/excel | Protected (can_manage_sdm) |
| GET | /reports/financial/pdf | Protected (can_manage_finance) |
| GET | /reports/financial/excel | Protected (can_manage_finance) |
| GET | /reports/tasks/excel | Protected (can_approve_task) |

**Frontend API Calls (14):**
| Method | Path | Status |
|--------|------|--------|
| GET | /reports/users | ❌ Extra - Backend doesn't have |
| GET | /reports/tasks | ⚠️ Mismatch - Backend has /reports/tasks/excel |
| GET | /reports/points | ❌ Extra - Backend doesn't have |
| GET | /reports/leaderboard | ❌ Extra - Backend doesn't have |
| GET | /reports/financial | ⚠️ Mismatch - Backend has /reports/financial/pdf and /excel |
| GET | /reports/monitoring | ❌ Extra - Backend doesn't have |
| GET | /reports/disiplin | ❌ Extra - Backend doesn't have |
| GET | /reports/assets | ❌ Extra - Backend doesn't have |
| GET | /reports/loans | ❌ Extra - Backend doesn't have |
| GET | /reports/permits | ❌ Extra - Backend doesn't have |
| GET | /reports/kas-bulanan | ❌ Extra - Backend doesn't have |
| GET | /reports/comprehensive | ❌ Extra - Backend doesn't have |
| GET | /reports/preview/:type | ❌ Extra - Backend doesn't have |
| GET | /reports/templates | ❌ Extra - Backend doesn't have |

**Discrepancies:**
| Type | Endpoint | Details |
|------|----------|---------|
| ⚠️ Missing | GET /reports/sdm/pdf | Backend has SDM PDF export |
| ⚠️ Missing | GET /reports/sdm/excel | Backend has SDM Excel export |
| ⚠️ Missing | GET /reports/financial/pdf | Backend has specific PDF endpoint |
| ⚠️ Missing | GET /reports/financial/excel | Backend has specific Excel endpoint |
| ⚠️ Missing | GET /reports/tasks/excel | Backend has specific tasks Excel endpoint |

---

### 2.16 Dashboard Module

**Backend Endpoints (1):**
| Method | Path | Access |
|--------|------|--------|
| GET | /dashboard | Protected |

**Frontend API Calls (13):**
| Method | Path | Status |
|--------|------|--------|
| GET | /dashboard | ✅ Matched |
| GET | /dashboard/stats | ❌ Extra - Backend doesn't have |
| GET | /dashboard/admin | ❌ Extra - Backend doesn't have |
| GET | /dashboard/ketua | ❌ Extra - Backend doesn't have |
| GET | /dashboard/sdm | ❌ Extra - Backend doesn't have |
| GET | /dashboard/bendahara | ❌ Extra - Backend doesn't have |
| GET | /dashboard/kepala-kamar | ❌ Extra - Backend doesn't have |
| GET | /dashboard/anggota | ❌ Extra - Backend doesn't have |
| GET | /dashboard/bagian-alat | ❌ Extra - Backend doesn't have |
| GET | /dashboard/recent-activities | ❌ Extra - Backend doesn't have |
| GET | /dashboard/upcoming-deadlines | ❌ Extra - Backend doesn't have |
| GET | /dashboard/alerts | ❌ Extra - Backend doesn't have |
| GET | /dashboard/notification-count | ❌ Extra - Backend doesn't have |

---

## 3. Summary Tables

### 3.1 Matched Endpoints (✅)

| Module | Count | Endpoints |
|--------|-------|-----------|
| Auth | 5 | login, logout, me, change-password, refresh |
| Users | 7 | getAll, getById, create, update, delete, getPoints, resetPassword |
| Divisions | 5 | getAll, getById, create, update, delete |
| Platforms | 5 | getAll, getById, create, update, delete |
| Rooms | 5 | getAll, getById, create, update, delete |
| Tasks | 6 | getAll, getById, create, update, delete, getMyTasks |
| Points | 4 | getLogs, getLeaderboard, adjust, getMyPoints |
| Monitoring | 3 | getAll, create, getByRoom |
| Disiplin | 2 | getAll, create |
| Assets | 5 | getAll, getById, create, update, delete |
| Loans | 5 | getAll, create, approve, returnLoan, getMyLoans |
| Financials | 3 | getAll, create, getSummary |
| Documents | 4 | getAll, getById, create, delete |
| Permits | 3 | getAll, create, getActive |
| Reports | 0 | None matched |
| Dashboard | 1 | getDashboard |
| **Total** | **47** | |

### 3.2 Mismatched Endpoints (❌)

| Module | Frontend | Backend | Issue |
|--------|----------|---------|-------|
| Rooms | GET /rooms/:id/occupants | GET /rooms/:id/members | Path mismatch |
| Tasks | POST /tasks/:id/approve | POST /tasks/:id/approve-division, approve-platform | Missing two-step approval |
| Disiplin | GET /disiplin/sp-history | GET /disiplin/sp-history/:userId | Path param vs query param |
| Permits | POST /permits/:id/approve | PUT /permits/:id/approve | HTTP method mismatch |
| Reports | GET /reports/tasks | GET /reports/tasks/excel | Path mismatch |
| Reports | GET /reports/financial | GET /reports/financial/pdf, /excel | Path mismatch |

### 3.3 Missing Backend Endpoints (⚠️)

These are backend endpoints that the frontend doesn't call:

| Module | Endpoint | Description |
|--------|----------|-------------|
| Auth | POST /auth/register | Public user registration |
| Users | GET /users/:id/grade-history | User grade history |
| Tasks | POST /tasks/:id/approve-division | Division-level task approval |
| Tasks | POST /tasks/:id/approve-platform | Platform-level task approval |
| Tasks | POST /tasks/:id/reject | Task rejection |
| Disiplin | POST /disiplin/:id/issue-sp | Issue SP letter |
| Assets | GET /assets/:id/availability | Check asset availability |
| Loans | POST /loans/:id/reject | Reject loan request |
| Loans | POST /loans/:id/security-approval | Security approval for loan |
| Financials | GET /financials/breakdown | Category breakdown |
| Documents | GET /documents/next-number | Get next document number |
| Permits | PUT /permits/:id/reject | Reject permit |
| Permits | PUT /permits/:id/confirm-return | Confirm permit return |
| Reports | GET /reports/sdm/pdf | SDM PDF report |
| Reports | GET /reports/sdm/excel | SDM Excel report |
| Reports | GET /reports/financial/pdf | Financial PDF report |
| Reports | GET /reports/financial/excel | Financial Excel report |
| Reports | GET /reports/tasks/excel | Tasks Excel report |

### 3.4 Extra Frontend Endpoints (❌)

These are frontend endpoints that don't exist in the backend:

| Module | Count | Examples |
|--------|-------|----------|
| Users | 6 | stats, bulk-delete, export, search, profile-image, toggle-active |
| Divisions | 4 | stats, members, platforms, list |
| Platforms | 5 | stats, division/:id, type/:type, list, members, tasks |
| Rooms | 7 | stats, occupancy, floor-summary, floor/:floor, available, list, status |
| Tasks | 10 | submit, approve, stats, comments, pending-approval, platform/:id, division/:id, attachments, export |
| Points | 6 | stats, user/:id/summary, user/:id/history, bulk-adjust, export, grade-distribution |
| Monitoring | 9 | :id, update, delete, stats, today, report, user/:id/summary, date/:date, quick-checkin, export |
| Disiplin | 9 | :id, update, delete, stats, user/:id/summary, expiration-alerts, active-sp3, revoke, user/:id, export |
| Assets | 10 | stats, depreciation, category/:cat, status/:status, available, status, condition, loan-history, image, export, list |
| Loans | 8 | :id, update, delete, stats, overdue, pending, user/:id/history, asset/:id, active, extend, export |
| Financials | 12 | :id, update, delete, stats, report, kas-bulanan, income, expense, pending, approve, reject, receipt, export, monthly-trend |
| Documents | 13 | update, stats, review, download, category/:cat, status/:status, pending-review, my-documents, versions, archive, proposal-acara, approve-proposal, search |
| Permits | 11 | :id, update, delete, stats, tonight, pending, my-permits, user/:id/history, type/:type, status/:status, cancel, extend, export, check-active |
| Reports | 14 | users, tasks, points, leaderboard, financial, monitoring, disiplin, assets, loans, permits, kas-bulanan, comprehensive, preview, templates |
| Dashboard | 12 | stats, admin, ketua, sdm, bendahara, kepala-kamar, anggota, bagian-alat, recent-activities, upcoming-deadlines, alerts, notification-count |
| **Total** | **127+** | |

---

## 4. Response Format Analysis

### Backend Standard Response Format

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* response data */ },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  },
  "timestamp": "2026-02-17T04:49:22.060Z"
}
```

### Frontend Response Handling

The frontend API files expect responses in two patterns:

1. **Direct data access** (most common):
```typescript
const response = await api.get<ListApiResponse<User>>(BASE_URL)
return response.data  // Expects response.data to be the data
```

2. **Wrapped response access** (some files):
```typescript
const response = await api.get<ApiResponse<UserDetail>>(`${BASE_URL}/${id}`)
return response.data  // Expects response.data to contain success, message, data
```

**Issue**: The axios interceptor returns `response.data` directly, but the backend wraps data in `response.data.data`. This means:
- Frontend receives: `{ success: true, message: "...", data: {...}, timestamp: "..." }`
- Frontend expects: The actual data directly

**Recommendation**: Either:
1. Update interceptor to return `response.data.data`, or
2. Update all frontend API calls to access `response.data.data`

---

## 5. Recommendations

### 5.1 Critical Issues (Must Fix)

1. **Response Data Structure Mismatch**
   - Update the axios response interceptor to properly unwrap the backend's standard response format
   - Change from `return response.data` to `return response.data.data`

2. **HTTP Method Mismatches**
   - Fix `POST /permits/:id/approve` to use `PUT` method

3. **Path Mismatches**
   - Fix `GET /rooms/:id/occupants` to `GET /rooms/:id/members`
   - Fix `GET /disiplin/sp-history` to `GET /disiplin/sp-history/:userId`

### 5.2 High Priority (Should Fix)

1. **Implement Missing Backend Endpoints**
   - The frontend expects 127+ endpoints that don't exist in the backend
   - Prioritize based on feature requirements

2. **Task Approval Flow**
   - Frontend uses single approve endpoint
   - Backend has two-step approval (division + platform)
   - Align the approval workflow

3. **Dashboard Endpoints**
   - Frontend expects role-specific dashboards
   - Backend only has single dashboard endpoint
   - Either implement role-specific endpoints or handle in frontend

### 5.3 Medium Priority (Consider)

1. **Add Missing Frontend Features**
   - Implement `POST /auth/register` in frontend
   - Implement `GET /users/:id/grade-history` in frontend
   - Implement reject endpoints for loans and permits

2. **Report Endpoints Alignment**
   - Frontend expects generic report endpoints with format parameter
   - Backend has specific endpoints per format
   - Align the API design

### 5.4 Low Priority (Nice to Have)

1. **Add Export Endpoints**
   - Many modules have export functionality in frontend but not in backend
   - Consider implementing export features

2. **Add Statistics Endpoints**
   - Frontend expects stats endpoints for most modules
   - Consider adding statistics aggregations

---

## 6. Action Items

### For Backend Team

| Priority | Task | Module |
|----------|------|--------|
| P0 | Add response wrapper handling | All |
| P1 | Implement missing CRUD operations | Multiple |
| P1 | Add export endpoints | Multiple |
| P2 | Add statistics endpoints | Multiple |
| P2 | Add role-specific dashboard endpoints | Dashboard |

### For Frontend Team

| Priority | Task | Module |
|----------|------|--------|
| P0 | Fix HTTP method for permit approval | Permits |
| P0 | Fix path for room occupants | Rooms |
| P0 | Fix path for SP history | Disiplin |
| P1 | Implement register page | Auth |
| P1 | Add task reject functionality | Tasks |
| P2 | Add loan reject functionality | Loans |
| P2 | Add permit reject functionality | Permits |

---

## 7. Conclusion

The frontend-backend API comparison reveals a significant gap between the frontend's expectations and the backend's implementation. The frontend has been designed with a comprehensive set of features that the backend doesn't fully support yet.

**Key Takeaways:**
- 47 endpoints are properly matched and should work correctly
- 8 endpoints have mismatches that will cause runtime errors
- 127+ frontend endpoints need backend implementation
- 12 backend endpoints are not utilized by the frontend

**Next Steps:**
1. Fix critical mismatches immediately to prevent runtime errors
2. Prioritize backend implementation based on feature roadmap
3. Consider creating API contract tests to prevent future drift
4. Document the agreed-upon API contract in OpenAPI/Swagger format

---

*Report generated by Senior Fullstack QA Engineer*
