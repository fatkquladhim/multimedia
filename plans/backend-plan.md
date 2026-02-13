# Backend Architecture Plan
## Multimedia & Organization ERP System

---

## 1. Technology Stack

| Component | Technology |
|-----------|------------|
| Runtime | Node.js (v18+) |
| Framework | Express.js |
| Database | PostgreSQL (v14+) |
| ORM | Prisma |
| Authentication | JWT (jsonwebtoken) |
| Password Hashing | bcrypt |
| Validation | Joi / Zod |
| File Upload | Multer |
| PDF Generation | PDFKit / jsPDF |
| Excel Export | ExcelJS |
| Documentation | Swagger/OpenAPI |
| Testing | Jest + Supertest |

---

## 2. Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js          # Database connection config
│   │   ├── jwt.js               # JWT configuration
│   │   └── storage.js           # File storage config
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── division.controller.js
│   │   ├── platform.controller.js
│   │   ├── task.controller.js
│   │   ├── point.controller.js
│   │   ├── room.controller.js
│   │   ├── monitoring.controller.js
│   │   ├── disiplin.controller.js
│   │   ├── asset.controller.js
│   │   ├── loan.controller.js
│   │   ├── financial.controller.js
│   │   ├── document.controller.js
│   │   ├── permit.controller.js
│   │   ├── report.controller.js     # PDF/Excel export
│   │   └── dashboard.controller.js  # Analytics & Statistics
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js   # JWT verification
│   │   ├── rbac.middleware.js   # Role-based access control
│   │   ├── validation.middleware.js
│   │   ├── error.middleware.js
│   │   └── upload.middleware.js
│   │
│   ├── models/                  # Prisma schema generated
│   │   └── index.js
│   │
│   ├── routes/
│   │   ├── index.js             # Route aggregator
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── division.routes.js
│   │   ├── platform.routes.js
│   │   ├── task.routes.js
│   │   ├── point.routes.js
│   │   ├── room.routes.js
│   │   ├── monitoring.routes.js
│   │   ├── disiplin.routes.js
│   │   ├── asset.routes.js
│   │   ├── loan.routes.js
│   │   ├── financial.routes.js
│   │   ├── document.routes.js
│   │   ├── permit.routes.js
│   │   ├── report.routes.js      # Export endpoints
│   │   └── dashboard.routes.js   # Analytics endpoints
│   │
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── task.service.js
│   │   ├── point.service.js
│   │   ├── grade.service.js     # Auto-tiering logic
│   │   ├── monitoring.service.js
│   │   ├── disiplin.service.js
│   │   ├── asset.service.js
│   │   ├── loan.service.js
│   │   ├── financial.service.js
│   │   ├── document.service.js
│   │   ├── permit.service.js
│   │   ├── notification.service.js
│   │   ├── report.service.js     # PDF/Excel generation
│   │   └── dashboard.service.js  # Analytics & Statistics
│   │
│   ├── utils/
│   │   ├── response.js          # Standard API response
│   │   ├── logger.js
│   │   ├── pagination.js
│   │   ├── helpers.js
│   │   ├── pdf.generator.js     # PDF generation templates
│   │   └── excel.generator.js   # Excel generation templates
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── user.validator.js
│   │   ├── task.validator.js
│   │   └── ...                  # Other validators
│   │
│   └── app.js                   # Express app setup
│
├── prisma/
│   ├── schema.prisma            # Database schema
│   ├── migrations/              # Migration files
│   └── seeds/
│       ├── roles.seed.js
│       ├── divisions.seed.js
│       ├── platforms.seed.js
│       └── admin.seed.js
│
├── uploads/                     # File storage
│   ├── tasks/
│   ├── documents/
│   └── evidence/
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── .env.example
├── package.json
└── README.md
```

---

## 3. Database Schema (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==================== CORE MODULE ====================

model Role {
  id          Int       @id @default(autoincrement())
  roleName    String    @unique @map("role_name")
  permissions Json      // { can_approve_task: true, can_manage_tools: true, ... }
  users       User[]
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  @@map("roles")
}

model Division {
  id           Int      @id @default(autoincrement())
  divisionName String   @unique @map("division_name")
  isCyber      Boolean  @default(false) @map("is_cyber")
  users        User[]
  tasks        Task[]
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  @@map("divisions")
}

model Platform {
  id           Int      @id @default(autoincrement())
  platformName String   @unique @map("platform_name")
  users        User[]
  tasks        Task[]
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  @@map("platforms")
}

model Room {
  id            Int      @id @default(autoincrement())
  roomName      String   @unique @map("room_name")
  kepalaKamarId Int?     @map("kepala_kamar_id")
  kepalaKamar   User?    @relation("RoomHead", fields: [kepalaKamarId], references: [id])
  members       User[]   @relation("RoomMembers")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  @@map("rooms")
}

model User {
  id                   Int               @id @default(autoincrement())
  name                 String
  email                String            @unique
  password             String
  roleId               Int               @map("role_id")
  role                 Role              @relation(fields: [roleId], references: [id])
  divisionId           Int               @map("division_id")
  division             Division          @relation(fields: [divisionId], references: [id])
  platformId           Int?              @map("platform_id")
  platform             Platform?         @relation(fields: [platformId], references: [id])
  kamarId              Int?              @map("kamar_id")
  kamar                Room?             @relation("RoomMembers", fields: [kamarId], references: [id])
  memberGrade          MemberGrade       @default(E) @map("member_grade")
  totalTechnicalPoints Int               @default(0) @map("total_technical_points")
  spStatus             Int               @default(0) @map("sp_status") // 0-3
  isActive             Boolean           @default(true) @map("is_active")
  
  // Relations
  tasks                Task[]
  pointLogs            PointLog[]
  dailyMonitoring      DailyMonitoring[]
  dailyMonitoringAsChecker DailyMonitoring[] @relation("Checker")
  disiplinReports      DisiplinReport[]  @relation("Reported")
  disiplinReportsAsReporter DisiplinReport[] @relation("Reporter")
  assetLoans           AssetLoan[]
  nightPermits         NightPermit[]
  nightPermitsAsSecurity NightPermit[] @relation("Security")
  financialLogs        FinancialLog[]
  
  createdAt            DateTime          @default(now()) @map("created_at")
  updatedAt            DateTime          @updatedAt @map("updated_at")

  @@map("users")
}

enum MemberGrade {
  A
  B
  C
  D
  E
}

// ==================== MULTIMEDIA MODULE ====================

model Task {
  id            Int           @id @default(autoincrement())
  userId        Int           @map("user_id")
  user          User          @relation(fields: [userId], references: [id])
  divisionId    Int           @map("division_id")
  division      Division      @relation(fields: [divisionId], references: [id])
  platformId    Int?          @map("platform_id")
  platform      Platform?     @relation(fields: [platformId], references: [id])
  title         String
  description   String?
  fileUrl       String?       @map("file_url")
  status        TaskStatus    @default(pending)
  pointsEarned  Int           @default(0) @map("points_earned")
  approvedByDivision Int?     @map("approved_by_division")
  approvedByPlatform Int?     @map("approved_by_platform")
  rejectedBy    Int?          @map("rejected_by")
  rejectionNote String?       @map("rejection_note")
  createdAt     DateTime      @default(now()) @map("created_at")
  updatedAt     DateTime      @updatedAt @map("updated_at")

  @@map("tasks")
}

enum TaskStatus {
  pending
  approved_division
  approved_platform
  rejected
}

model PointLog {
  id        Int      @id @default(autoincrement())
  userId    Int      @map("user_id")
  user      User      @relation(fields: [userId], references: [id])
  amount    Int       // Positive or negative
  reason    String
  taskId    Int?      @map("task_id")
  createdAt DateTime @default(now()) @map("created_at")

  @@map("point_logs")
}

// ==================== PONDOK MODULE ====================

model DailyMonitoring {
  id               Int      @id @default(autoincrement())
  userId           Int      @map("user_id")
  user             User      @relation(fields: [userId], references: [id])
  checkerId        Int      @map("checker_id")
  checker          User      @relation("Checker", fields: [checkerId], references: [id])
  ngajiStatus      Boolean  @default(false) @map("ngaji_status")
  hafalanProgress  String?  @map("hafalan_progress")
  behaviorScore    Int      @default(5) @map("behavior_score") // 1-10
  note             String?
  createdAt        DateTime @default(now()) @map("created_at")

  @@unique([userId, createdAt]) // One record per user per day
  @@map("daily_monitoring")
}

model DisiplinReport {
  id             Int           @id @default(autoincrement())
  userId         Int           @map("user_id")
  user           User           @relation("Reported", fields: [userId], references: [id])
  reporterId     Int           @map("reporter_id")
  reporter       User           @relation("Reporter", fields: [reporterId], references: [id])
  violationType  ViolationType @map("violation_type")
  description    String
  spIssued       Int           @default(0) @map("sp_issued") // 0-3
  createdAt      DateTime      @default(now()) @map("created_at")

  @@map("disiplin_reports")
}

enum ViolationType {
  ringan
  sedang
  berat
}

// ==================== LOGISTICS MODULE ====================

model Asset {
  id                Int         @id @default(autoincrement())
  assetName         String      @map("asset_name")
  minGradeRequired  MemberGrade @default(E) @map("min_grade_required")
  stockTotal        Int         @map("stock_total")
  stockAvailable    Int         @map("stock_available")
  isForRental       Boolean     @default(false) @map("is_for_rental")
  rentalPrice       Decimal?    @map("rental_price") @db.Decimal(15, 2)
  loans             AssetLoan[]
  createdAt         DateTime    @default(now()) @map("created_at")
  updatedAt         DateTime    @updatedAt @map("updated_at")

  @@map("assets")
}

model AssetLoan {
  id               Int           @id @default(autoincrement())
  assetId          Int           @map("asset_id")
  asset            Asset         @relation(fields: [assetId], references: [id])
  userId           Int           @map("user_id")
  user             User          @relation(fields: [userId], references: [id])
  loanDate         DateTime      @map("loan_date")
  returnDate       DateTime?     @map("return_date")
  actualReturnDate DateTime?     @map("actual_return_date")
  status           LoanStatus    @default(requested)
  securityApproval Boolean      @default(false) @map("security_approval")
  approvedBy       Int?          @map("approved_by")
  note             String?
  createdAt        DateTime      @default(now()) @map("created_at")
  updatedAt        DateTime      @updatedAt @map("updated_at")

  @@map("asset_loans")
}

enum LoanStatus {
  requested
  borrowed
  returned
  rejected
}

// ==================== ADMINISTRATION MODULE ====================

model FinancialLog {
  id           Int            @id @default(autoincrement())
  category     FinancialCategory
  type         FinancialType
  amount       Decimal        @db.Decimal(15, 2)
  description  String
  evidenceUrl  String?        @map("evidence_url")
  bendaharaId  Int            @map("bendahara_id")
  bendahara    User           @relation(fields: [bendaharaId], references: [id])
  createdAt    DateTime       @default(now()) @map("created_at")

  @@map("financial_logs")
}

enum FinancialCategory {
  iuran
  sewa_alat
  operasional
  lainnya
}

enum FinancialType {
  income
  expense
}

model Document {
  id         Int           @id @default(autoincrement())
  docNumber  String        @unique @map("doc_number")
  title      String
  type       DocType
  fileUrl    String        @map("file_url")
  createdBy  Int           @map("created_by")
  createdAt  DateTime      @default(now()) @map("created_at")

  @@map("documents")
}

enum DocType {
  surat_masuk
  surat_keluar
  notulensi
}

model NightPermit {
  id             Int         @id @default(autoincrement())
  userId         Int         @map("user_id")
  user           User        @relation(fields: [userId], references: [id])
  reason         String
  destination    String
  startTime      DateTime    @map("start_time")
  endTime        DateTime    @map("end_time")
  actualReturn   DateTime?   @map("actual_return")
  permitType     PermitType  @map("permit_type")
  status         PermitStatus @default(pending)
  securityId     Int?        @map("security_id")
  security       User?       @relation("Security", fields: [securityId], references: [id])
  rejectionNote  String?     @map("rejection_note")
  isAutoApproved Boolean     @default(false) @map("is_auto_approved")
  createdAt      DateTime    @default(now()) @map("created_at")
  updatedAt      DateTime    @updatedAt @map("updated_at")

  @@map("night_permits")
}

enum PermitType {
  tugas
  pribadi
  darurat
}

enum PermitStatus {
  pending
  approved
  rejected
  expired
}
```

---

## 4. API Endpoints Design

### 4.1 Authentication Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/login` | User login | Public |
| POST | `/api/auth/logout` | User logout | Authenticated |
| GET | `/api/auth/me` | Get current user | Authenticated |
| POST | `/api/auth/refresh` | Refresh token | Authenticated |
| POST | `/api/auth/change-password` | Change password | Authenticated |

### 4.2 User Management Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/users` | List all users | Admin, SDM |
| GET | `/api/users/:id` | Get user detail | Admin, SDM, Ketua |
| POST | `/api/users` | Create user | Admin |
| PUT | `/api/users/:id` | Update user | Admin, SDM |
| DELETE | `/api/users/:id` | Deactivate user | Admin |
| GET | `/api/users/:id/points` | Get user points | Admin, SDM, Self |
| GET | `/api/users/:id/grade-history` | Get grade history | Admin, SDM |

### 4.3 Division & Platform Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/divisions` | List divisions | All |
| POST | `/api/divisions` | Create division | Admin |
| PUT | `/api/divisions/:id` | Update division | Admin |
| DELETE | `/api/divisions/:id` | Delete division | Admin |
| GET | `/api/platforms` | List platforms | All |
| POST | `/api/platforms` | Create platform | Admin |
| PUT | `/api/platforms/:id` | Update platform | Admin |
| DELETE | `/api/platforms/:id` | Delete platform | Admin |

### 4.4 Task Management Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/tasks` | List tasks (filtered by role) | Ketua, Anggota |
| GET | `/api/tasks/:id` | Get task detail | Ketua, Anggota |
| POST | `/api/tasks` | Submit task | Anggota |
| PUT | `/api/tasks/:id` | Update task | Anggota (owner) |
| DELETE | `/api/tasks/:id` | Delete task | Anggota (owner) |
| POST | `/api/tasks/:id/approve-division` | Approve by division head | Ketua Divisi |
| POST | `/api/tasks/:id/approve-platform` | Approve by platform head | Ketua Platform |
| POST | `/api/tasks/:id/reject` | Reject task | Ketua |

### 4.5 Point Management Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/points/logs` | Get point logs | Admin, SDM |
| POST | `/api/points/adjust` | Manual point adjustment | SDM |
| GET | `/api/points/leaderboard` | Get leaderboard | All |

### 4.6 Room & Monitoring Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/rooms` | List rooms | All |
| POST | `/api/rooms` | Create room | Admin |
| PUT | `/api/rooms/:id` | Update room | Admin |
| DELETE | `/api/rooms/:id` | Delete room | Admin |
| GET | `/api/rooms/:id/members` | Get room members | Kepala Kamar |
| POST | `/api/monitoring` | Submit daily monitoring | Kepala Kamar |
| GET | `/api/monitoring` | Get monitoring records | Kepala Kamar, SDM |
| PUT | `/api/monitoring/:id` | Update monitoring | Kepala Kamar |

### 4.7 Discipline Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/disiplin/reports` | Create discipline report | Kepala Kamar |
| GET | `/api/disiplin/reports` | List reports | SDM, Ketua |
| GET | `/api/disiplin/reports/:id` | Get report detail | SDM |
| POST | `/api/disiplin/issue-sp` | Issue SP | SDM |
| GET | `/api/disiplin/sp-history/:userId` | Get SP history | SDM, Self |

### 4.8 Asset Management Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/assets` | List assets | All |
| POST | `/api/assets` | Create asset | Bagian Alat |
| PUT | `/api/assets/:id` | Update asset | Bagian Alat |
| DELETE | `/api/assets/:id` | Delete asset | Bagian Alat |
| GET | `/api/assets/:id/availability` | Check availability | All |

### 4.9 Asset Loan Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/loans` | Request loan | Anggota |
| GET | `/api/loans` | List loans | Anggota (own), Bagian Alat |
| GET | `/api/loans/:id` | Get loan detail | Anggota (own), Bagian Alat |
| POST | `/api/loans/:id/approve` | Approve loan | Bagian Alat |
| POST | `/api/loans/:id/reject` | Reject loan | Bagian Alat |
| POST | `/api/loans/:id/return` | Return asset | Bagian Alat |
| POST | `/api/loans/:id/security-approval` | Security approval | Bagian Keamanan |

### 4.10 Financial Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/financials` | List financial logs | Bendahara, Admin |
| POST | `/api/financials` | Create financial log | Bendahara |
| GET | `/api/financials/:id` | Get detail | Bendahara |
| GET | `/api/financials/report` | Generate report | Bendahara |
| GET | `/api/financials/summary` | Get summary | Bendahara |

### 4.11 Document Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/documents` | List documents | Sekretaris, Admin |
| POST | `/api/documents` | Create document | Sekretaris |
| GET | `/api/documents/:id` | Get document | Sekretaris |
| DELETE | `/api/documents/:id` | Delete document | Sekretaris |
| GET | `/api/documents/next-number` | Get next doc number | Sekretaris |

### 4.12 Night Permit Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/permits` | Submit permit request | Anggota |
| GET | `/api/permits` | List permits | Anggota (own), Keamanan |
| GET | `/api/permits/:id` | Get permit detail | Anggota (own), Keamanan |
| POST | `/api/permits/:id/approve` | Approve permit | Bagian Keamanan |
| POST | `/api/permits/:id/reject` | Reject permit | Bagian Keamanan |
| POST | `/api/permits/:id/confirm-return` | Confirm return | Bagian Keamanan |
| GET | `/api/permits/active` | Get active permits | Keamanan |

### 4.13 Report & Export Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/reports/users/pdf` | Export user list to PDF | Admin, SDM |
| GET | `/api/reports/users/excel` | Export user list to Excel | Admin, SDM |
| GET | `/api/reports/financial/pdf` | Export financial report to PDF | Bendahara, Admin |
| GET | `/api/reports/financial/excel` | Export financial report to Excel | Bendahara, Admin |
| GET | `/api/reports/monitoring/pdf` | Export monitoring report to PDF | Kepala Kamar, SDM |
| GET | `/api/reports/monitoring/excel` | Export monitoring report to Excel | Kepala Kamar, SDM |
| GET | `/api/reports/disiplin/pdf` | Export discipline report to PDF | SDM, Admin |
| GET | `/api/reports/disiplin/excel` | Export discipline report to Excel | SDM, Admin |
| GET | `/api/reports/tasks/pdf` | Export task summary to PDF | Ketua, Admin |
| GET | `/api/reports/tasks/excel` | Export task summary to Excel | Ketua, Admin |
| GET | `/api/reports/loans/pdf` | Export asset loan history to PDF | Bagian Alat, Admin |
| GET | `/api/reports/loans/excel` | Export asset loan history to Excel | Bagian Alat, Admin |
| GET | `/api/reports/permits/pdf` | Export permit history to PDF | Bagian Keamanan, Admin |
| GET | `/api/reports/permits/excel` | Export permit history to Excel | Bagian Keamanan, Admin |
| GET | `/api/reports/grade-summary/pdf` | Export grade summary to PDF | SDM, Admin |
| GET | `/api/reports/grade-summary/excel` | Export grade summary to Excel | SDM, Admin |

### 4.14 Dashboard Analytics Module

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/dashboard/overview` | Get overview statistics | All Roles |
| GET | `/api/dashboard/admin-stats` | Get admin dashboard statistics | Admin |
| GET | `/api/dashboard/ketua-stats` | Get Ketua dashboard statistics | Ketua 1, Ketua 2 |
| GET | `/api/dashboard/sdm-stats` | Get SDM dashboard statistics | SDM |
| GET | `/api/dashboard/bendahara-stats` | Get Bendahara dashboard statistics | Bendahara |
| GET | `/api/dashboard/kepala-kamar-stats` | Get Kepala Kamar dashboard statistics | Kepala Kamar |
| GET | `/api/dashboard/anggota-stats` | Get Anggota dashboard statistics | Anggota |
| GET | `/api/dashboard/task-analytics` | Get task analytics with charts data | Ketua, Admin |
| GET | `/api/dashboard/grade-distribution` | Get grade distribution statistics | SDM, Admin |
| GET | `/api/dashboard/point-trends` | Get point trends over time | All |
| GET | `/api/dashboard/financial-summary` | Get financial summary for current month | Bendahara, Admin |
| GET | `/api/dashboard/asset-utilization` | Get asset utilization statistics | Bagian Alat, Admin |
| GET | `/api/dashboard/permit-activity` | Get permit activity statistics | Bagian Keamanan, Admin |
| GET | `/api/dashboard/monitoring-summary` | Get monitoring summary for room | Kepala Kamar |
| GET | `/api/dashboard/division-performance` | Get division performance comparison | Ketua, Admin |
| GET | `/api/dashboard/platform-output` | Get platform output statistics | Ketua, Admin |

---

## 5. Authentication & Authorization

### 5.1 JWT Token Structure

```json
{
  "userId": 1,
  "email": "user@example.com",
  "roleId": 1,
  "roleName": "Admin",
  "divisionId": 1,
  "permissions": {
    "can_approve_task": true,
    "can_manage_tools": true
  },
  "iat": 1234567890,
  "exp": 1234571490
}
```

### 5.2 RBAC Middleware Implementation

```javascript
// middlewares/rbac.middleware.js

const checkPermission = (permission) => {
  return (req, res, next) => {
    const userPermissions = req.user.permissions;
    
    if (userPermissions[permission] === true) {
      return next();
    }
    
    return res.status(403).json({
      success: false,
      message: 'Access denied. Insufficient permissions.'
    });
  };
};

const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user.roleName;
    
    if (allowedRoles.includes(userRole)) {
      return next();
    }
    
    return res.status(403).json({
      success: false,
      message: 'Access denied. Role not authorized.'
    });
  };
};

// Division scoping for Ketua 1 vs Ketua 2
const scopeByDivision = (req, res, next) => {
  const userRole = req.user.roleName;
  const userDivisionId = req.user.divisionId;
  
  if (userRole === 'Ketua 1') {
    // Can only see non-Cyber divisions
    req.divisionFilter = { isCyber: false };
  } else if (userRole === 'Ketua 2') {
    // Can only see Cyber division
    req.divisionFilter = { isCyber: true };
  }
  
  next();
};
```

### 5.3 Permission Matrix

| Permission | Admin | Ketua 1 | Ketua 2 | Sekretaris | Bendahara | SDM | Bagian Alat | Bagian Keamanan | Kepala Kamar | Anggota |
|------------|-------|---------|---------|------------|-----------|-----|-------------|-----------------|--------------|---------|
| manage_users | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ |
| approve_task_division | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| approve_task_platform | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| manage_documents | ✓ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| manage_financial | ✓ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| manage_grade | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ |
| issue_sp | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ |
| manage_assets | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ |
| approve_loans | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ |
| approve_permits | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ |
| view_wifi_password | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ |
| submit_monitoring | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ |
| submit_task | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| request_loan | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| request_permit | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |

---

## 6. Business Logic Implementation

### 6.1 Auto-Tiering Service

```javascript
// services/grade.service.js

const GRADE_THRESHOLDS = {
  A: 1000,
  B: 500,
  C: 200,
  D: 50,
  E: 0
};

const calculateGrade = (totalPoints, spStatus) => {
  // Determine base grade from points
  let baseGrade = 'E';
  
  if (totalPoints >= GRADE_THRESHOLDS.A) baseGrade = 'A';
  else if (totalPoints >= GRADE_THRESHOLDS.B) baseGrade = 'B';
  else if (totalPoints >= GRADE_THRESHOLDS.C) baseGrade = 'C';
  else if (totalPoints >= GRADE_THRESHOLDS.D) baseGrade = 'D';
  
  // Apply SP penalty (grade reduction)
  const gradeOrder = ['A', 'B', 'C', 'D', 'E'];
  const currentIndex = gradeOrder.indexOf(baseGrade);
  const penalizedIndex = Math.min(currentIndex + spStatus, 4);
  
  return gradeOrder[penalizedIndex];
};

const updateUserGrade = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { totalTechnicalPoints: true, spStatus: true }
  });
  
  const newGrade = calculateGrade(
    user.totalTechnicalPoints,
    user.spStatus
  );
  
  await prisma.user.update({
    where: { id: userId },
    data: { memberGrade: newGrade }
  });
  
  return newGrade;
};
```

### 6.2 Task Approval Flow

```javascript
// services/task.service.js

const approveTaskByDivision = async (taskId, approverId) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { user: true }
  });
  
  // Check if approver has access to this division
  // Ketua 1 cannot approve Cyber tasks, Ketua 2 can only approve Cyber tasks
  
  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: {
      status: 'approved_division',
      approvedByDivision: approverId
    }
  });
  
  return updatedTask;
};

const approveTaskByPlatform = async (taskId, approverId) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId }
  });
  
  // Must be approved by division first
  if (task.status !== 'approved_division') {
    throw new Error('Task must be approved by division first');
  }
  
  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: {
      status: 'approved_platform',
      approvedByPlatform: approverId,
      pointsEarned: calculatePoints(task) // Based on task complexity
    }
  });
  
  // Update user total points
  await prisma.user.update({
    where: { id: task.userId },
    data: {
      totalTechnicalPoints: {
        increment: updatedTask.pointsEarned
      }
    }
  });
  
  // Recalculate grade
  await updateUserGrade(task.userId);
  
  return updatedTask;
};
```

### 6.3 Asset Loan Validation

```javascript
// services/loan.service.js

const GRADE_PRIORITY = { A: 1, B: 2, C: 3, D: 4, E: 5 };

const canBorrowAsset = (userGrade, assetMinGrade) => {
  return GRADE_PRIORITY[userGrade] <= GRADE_PRIORITY[assetMinGrade];
};

const requestLoan = async (userId, assetId, loanData) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { memberGrade: true, spStatus: true }
  });
  
  const asset = await prisma.asset.findUnique({
    where: { id: assetId }
  });
  
  // Check grade requirement
  if (!canBorrowAsset(user.memberGrade, asset.minGradeRequired)) {
    throw new Error('Grade not sufficient to borrow this asset');
  }
  
  // Check stock availability
  if (asset.stockAvailable <= 0) {
    throw new Error('Asset not available');
  }
  
  // Create loan request
  const loan = await prisma.assetLoan.create({
    data: {
      userId,
      assetId,
      loanDate: loanData.loanDate,
      returnDate: loanData.returnDate,
      status: 'requested'
    }
  });
  
  return loan;
};
```

### 6.4 Night Permit Auto-Approval

```javascript
// services/permit.service.js

const submitPermit = async (userId, permitData) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { memberGrade: true, spStatus: true }
  });
  
  // Check SP status - SP2 and SP3 cannot submit permits
  if (user.spStatus >= 2) {
    throw new Error('Cannot submit permit while under SP2 or SP3');
  }
  
  // Grade A gets auto-approval
  const isAutoApproved = user.memberGrade === 'A';
  
  const permit = await prisma.nightPermit.create({
    data: {
      userId,
      reason: permitData.reason,
      destination: permitData.destination,
      startTime: permitData.startTime,
      endTime: permitData.endTime,
      permitType: permitData.permitType,
      status: isAutoApproved ? 'approved' : 'pending',
      isAutoApproved
    }
  });
  
  return permit;
};

const confirmReturn = async (permitId, actualReturnTime) => {
  const permit = await prisma.nightPermit.findUnique({
    where: { id: permitId },
    include: { user: true }
  });
  
  const isLate = actualReturnTime > permit.endTime;
  
  await prisma.nightPermit.update({
    where: { id: permitId },
    data: { actualReturn: actualReturnTime }
  });
  
  if (isLate) {
    // Send notification to SDM and Kepala Kamar
    await notificationService.sendLateReturnNotification(permit);
  }
  
  return { permit, isLate };
};
```

### 6.5 Report & Export Service

```javascript
// services/report.service.js
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

// ==================== PDF GENERATION ====================

const generateUserListPDF = async (users, filters = {}) => {
  const doc = new PDFDocument({ margin: 50 });
  const chunks = [];
  
  return new Promise((resolve, reject) => {
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    
    // Header
    doc.fontSize(20).font('Helvetica-Bold')
       .text('LAPORAN DATA ANGGOTA', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica')
       .text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, { align: 'center' });
    doc.moveDown(1);
    
    // Filter info
    if (filters.division) {
      doc.fontSize(10).text(`Divisi: ${filters.division}`);
    }
    if (filters.grade) {
      doc.fontSize(10).text(`Grade: ${filters.grade}`);
    }
    doc.moveDown(1);
    
    // Table header
    const tableTop = doc.y;
    const colWidths = [30, 150, 100, 80, 60, 60];
    const headers = ['No', 'Nama', 'Email', 'Divisi', 'Grade', 'SP'];
    
    doc.font('Helvetica-Bold').fontSize(9);
    let x = 50;
    headers.forEach((header, i) => {
      doc.text(header, x, tableTop, { width: colWidths[i], align: 'center' });
      x += colWidths[i];
    });
    
    // Table rows
    doc.font('Helvetica').fontSize(8);
    let y = tableTop + 20;
    
    users.forEach((user, index) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
      
      x = 50;
      const row = [
        (index + 1).toString(),
        user.name,
        user.email,
        user.division?.divisionName || '-',
        user.memberGrade,
        user.spStatus.toString()
      ];
      
      row.forEach((cell, i) => {
        doc.text(cell, x, y, { width: colWidths[i], align: 'center' });
        x += colWidths[i];
      });
      y += 18;
    });
    
    // Footer
    doc.moveDown(2);
    doc.fontSize(8).text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`);
    
    doc.end();
  });
};

const generateFinancialReportPDF = async (transactions, summary) => {
  const doc = new PDFDocument({ margin: 50 });
  const chunks = [];
  
  return new Promise((resolve, reject) => {
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    
    // Header
    doc.fontSize(20).font('Helvetica-Bold')
       .text('LAPORAN KEUANGAN', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica')
       .text(`Periode: ${summary.startDate} - ${summary.endDate}`, { align: 'center' });
    doc.moveDown(1);
    
    // Summary box
    doc.rect(50, doc.y, 500, 80).stroke();
    doc.moveDown(0.5);
    doc.fontSize(12).font('Helvetica-Bold').text('RINGKASAN', 60, doc.y);
    doc.moveDown(0.5);
    doc.font('Helvetica').fontSize(10)
       .text(`Total Pemasukan: Rp ${summary.totalIncome.toLocaleString('id-ID')}`, 60)
       .text(`Total Pengeluaran: Rp ${summary.totalExpense.toLocaleString('id-ID')}`, 60)
       .text(`Saldo: Rp ${summary.balance.toLocaleString('id-ID')}`, 60);
    doc.moveDown(2);
    
    // Transactions table
    const tableTop = doc.y;
    const colWidths = [30, 80, 80, 100, 200];
    const headers = ['No', 'Tanggal', 'Tipe', 'Jumlah', 'Keterangan'];
    
    doc.font('Helvetica-Bold').fontSize(9);
    let x = 50;
    headers.forEach((header, i) => {
      doc.text(header, x, tableTop, { width: colWidths[i], align: 'center' });
      x += colWidths[i];
    });
    
    doc.font('Helvetica').fontSize(8);
    let y = tableTop + 20;
    
    transactions.forEach((tx, index) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
      
      x = 50;
      const row = [
        (index + 1).toString(),
        tx.createdAt.toLocaleDateString('id-ID'),
        tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
        `Rp ${tx.amount.toLocaleString('id-ID')}`,
        tx.description
      ];
      
      row.forEach((cell, i) => {
        doc.text(cell, x, y, { width: colWidths[i], align: i === 3 ? 'right' : 'left' });
        x += colWidths[i];
      });
      y += 18;
    });
    
    doc.end();
  });
};

// ==================== EXCEL GENERATION ====================

const generateUserListExcel = async (users, filters = {}) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Data Anggota');
  
  // Header row
  worksheet.columns = [
    { header: 'No', key: 'no', width: 5 },
    { header: 'Nama', key: 'name', width: 25 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Divisi', key: 'division', width: 15 },
    { header: 'Platform', key: 'platform', width: 15 },
    { header: 'Grade', key: 'grade', width: 8 },
    { header: 'Total Poin', key: 'points', width: 12 },
    { header: 'Status SP', key: 'sp', width: 10 },
    { header: 'Status', key: 'status', width: 10 }
  ];
  
  // Style header
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  
  // Add data
  users.forEach((user, index) => {
    worksheet.addRow({
      no: index + 1,
      name: user.name,
      email: user.email,
      division: user.division?.divisionName || '-',
      platform: user.platform?.platformName || '-',
      grade: user.memberGrade,
      points: user.totalTechnicalPoints,
      sp: `SP${user.spStatus}`,
      status: user.isActive ? 'Aktif' : 'Nonaktif'
    });
  });
  
  // Add borders
  worksheet.eachRow((row, rowNumber) => {
    row.eachCell(cell => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });
  
  return workbook.xlsx.writeBuffer();
};

const generateFinancialReportExcel = async (transactions, summary) => {
  const workbook = new ExcelJS.Workbook();
  
  // Summary sheet
  const summarySheet = workbook.addWorksheet('Ringkasan');
  summarySheet.columns = [
    { header: 'Keterangan', key: 'desc', width: 30 },
    { header: 'Jumlah', key: 'amount', width: 25 }
  ];
  
  summarySheet.addRow({ desc: 'Total Pemasukan', amount: summary.totalIncome });
  summarySheet.addRow({ desc: 'Total Pengeluaran', amount: summary.totalExpense });
  summarySheet.addRow({ desc: 'Saldo', amount: summary.balance });
  
  summarySheet.getRow(3).font = { bold: true };
  summarySheet.getColumn('B').numFmt = '"Rp "#,##0';
  
  // Transactions sheet
  const txSheet = workbook.addWorksheet('Transaksi');
  txSheet.columns = [
    { header: 'No', key: 'no', width: 5 },
    { header: 'Tanggal', key: 'date', width: 15 },
    { header: 'Kategori', key: 'category', width: 15 },
    { header: 'Tipe', key: 'type', width: 12 },
    { header: 'Jumlah', key: 'amount', width: 18 },
    { header: 'Keterangan', key: 'description', width: 40 },
    { header: 'Bendahara', key: 'bendahara', width: 20 }
  ];
  
  txSheet.getRow(1).font = { bold: true };
  txSheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  txSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  
  transactions.forEach((tx, index) => {
    txSheet.addRow({
      no: index + 1,
      date: tx.createdAt,
      category: tx.category,
      type: tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      amount: tx.amount,
      description: tx.description,
      bendahara: tx.bendahara?.name || '-'
    });
  });
  
  txSheet.getColumn('E').numFmt = '"Rp "#,##0';
  
  return workbook.xlsx.writeBuffer();
};

const generateMonitoringReportExcel = async (records, filters = {}) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Monitoring Harian');
  
  worksheet.columns = [
    { header: 'No', key: 'no', width: 5 },
    { header: 'Tanggal', key: 'date', width: 12 },
    { header: 'Nama', key: 'name', width: 25 },
    { header: 'Kamar', key: 'room', width: 12 },
    { header: 'Ngaji', key: 'ngaji', width: 8 },
    { header: 'Hafalan', key: 'hafalan', width: 20 },
    { header: 'Skor Perilaku', key: 'behavior', width: 12 },
    { header: 'Catatan', key: 'note', width: 30 },
    { header: 'Pemeriksa', key: 'checker', width: 20 }
  ];
  
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  
  records.forEach((record, index) => {
    worksheet.addRow({
      no: index + 1,
      date: record.createdAt.toLocaleDateString('id-ID'),
      name: record.user?.name || '-',
      room: record.user?.kamar?.roomName || '-',
      ngaji: record.ngajiStatus ? '✓' : '✗',
      hafalan: record.hafalanProgress || '-',
      behavior: record.behaviorScore,
      note: record.note || '-',
      checker: record.checker?.name || '-'
    });
  });
  
  return workbook.xlsx.writeBuffer();
};

const generateDisciplineReportExcel = async (reports, filters = {}) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Laporan Disiplin');
  
  worksheet.columns = [
    { header: 'No', key: 'no', width: 5 },
    { header: 'Tanggal', key: 'date', width: 12 },
    { header: 'Nama Pelanggar', key: 'violator', width: 25 },
    { header: 'Jenis Pelanggaran', key: 'type', width: 15 },
    { header: 'Deskripsi', key: 'description', width: 40 },
    { header: 'SP Diterbitkan', key: 'sp', width: 12 },
    { header: 'Pelapor', key: 'reporter', width: 20 }
  ];
  
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  
  reports.forEach((report, index) => {
    worksheet.addRow({
      no: index + 1,
      date: report.createdAt.toLocaleDateString('id-ID'),
      violator: report.user?.name || '-',
      type: report.violationType,
      description: report.description,
      sp: report.spIssued > 0 ? `SP${report.spIssued}` : '-',
      reporter: report.reporter?.name || '-'
    });
  });
  
  return workbook.xlsx.writeBuffer();
};

module.exports = {
  generateUserListPDF,
  generateFinancialReportPDF,
  generateUserListExcel,
  generateFinancialReportExcel,
  generateMonitoringReportExcel,
  generateDisciplineReportExcel
};
```

### 6.6 Dashboard Analytics Service

```javascript
// services/dashboard.service.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ==================== OVERVIEW STATISTICS ====================

const getOverviewStats = async () => {
  const [
    totalUsers,
    activeUsers,
    totalTasks,
    pendingTasks,
    totalPoints,
    gradeDistribution
  ] = await Promise.all([
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: true } }),
    prisma.task.count(),
    prisma.task.count({ where: { status: 'pending' } }),
    prisma.user.aggregate({
      _sum: { totalTechnicalPoints: true }
    }),
    prisma.user.groupBy({
      by: ['memberGrade'],
      _count: { id: true },
      where: { isActive: true }
    })
  ]);

  return {
    totalUsers,
    activeUsers,
    totalTasks,
    pendingTasks,
    totalPoints: totalPoints._sum.totalTechnicalPoints || 0,
    gradeDistribution: gradeDistribution.reduce((acc, item) => {
      acc[item.memberGrade] = item._count.id;
      return acc;
    }, {})
  };
};

// ==================== ADMIN DASHBOARD ====================

const getAdminDashboardStats = async () => {
  const [
    userStats,
    taskStats,
    financialStats,
    assetStats,
    permitStats,
    disiplinStats
  ] = await Promise.all([
    // User statistics
    prisma.user.groupBy({
      by: ['memberGrade'],
      _count: { id: true },
      where: { isActive: true }
    }),
    // Task statistics
    prisma.task.groupBy({
      by: ['status'],
      _count: { id: true }
    }),
    // Financial statistics (current month)
    prisma.financialLog.aggregate({
      _sum: { amount: true },
      where: {
        type: 'income',
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        }
      }
    }),
    // Asset statistics
    prisma.asset.aggregate({
      _sum: { stockTotal: true, stockAvailable: true }
    }),
    // Active permits
    prisma.nightPermit.count({
      where: { status: 'approved' }
    }),
    // Discipline statistics
    prisma.disiplinReport.groupBy({
      by: ['violationType'],
      _count: { id: true }
    })
  ]);

  return {
    userStats: userStats.reduce((acc, item) => {
      acc[item.memberGrade] = item._count.id;
      return acc;
    }, {}),
    taskStats: taskStats.reduce((acc, item) => {
      acc[item.status] = item._count.id;
      return acc;
    }, {}),
    financialStats: {
      monthlyIncome: financialStats._sum.amount || 0
    },
    assetStats: {
      total: assetStats._sum.stockTotal || 0,
      available: assetStats._sum.stockAvailable || 0
    },
    activePermits: permitStats,
    disiplinStats: disiplinStats.reduce((acc, item) => {
      acc[item.violationType] = item._count.id;
      return acc;
    }, {})
  };
};

// ==================== KETUA DASHBOARD ====================

const getKetuaDashboardStats = async (divisionFilter = null) => {
  const whereClause = divisionFilter 
    ? { division: divisionFilter }
    : {};

  const [
    divisionStats,
    platformStats,
    taskTrends,
    topPerformers
  ] = await Promise.all([
    // Division performance
    prisma.user.groupBy({
      by: ['divisionId'],
      _count: { id: true },
      _sum: { totalTechnicalPoints: true },
      where: { isActive: true, ...whereClause },
      orderBy: { _sum: { totalTechnicalPoints: 'desc' } }
    }),
    // Platform output
    prisma.task.groupBy({
      by: ['platformId'],
      _count: { id: true },
      where: { status: 'approved_platform' }
    }),
    // Task trends (last 7 days)
    prisma.$queryRaw`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM tasks
      WHERE created_at >= NOW() - INTERVAL '7 days'
      GROUP BY DATE(created_at)
      ORDER BY date
    `,
    // Top performers
    prisma.user.findMany({
      where: { isActive: true, ...whereClause },
      select: {
        id: true,
        name: true,
        memberGrade: true,
        totalTechnicalPoints: true,
        division: { select: { divisionName: true } }
      },
      orderBy: { totalTechnicalPoints: 'desc' },
      take: 10
    })
  ]);

  return {
    divisionStats,
    platformStats,
    taskTrends,
    topPerformers
  };
};

// ==================== SDM DASHBOARD ====================

const getSDMDashboardStats = async () => {
  const [
    gradeDistribution,
    spDistribution,
    recentSP,
    behaviorTrends,
    monitoringCompliance
  ] = await Promise.all([
    // Grade distribution
    prisma.user.groupBy({
      by: ['memberGrade'],
      _count: { id: true },
      where: { isActive: true }
    }),
    // SP distribution
    prisma.user.groupBy({
      by: ['spStatus'],
      _count: { id: true },
      where: { isActive: true }
    }),
    // Recent SP issued
    prisma.disiplinReport.findMany({
      where: { spIssued: { gt: 0 } },
      include: {
        user: { select: { name: true, memberGrade: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    }),
    // Behavior score trends
    prisma.dailyMonitoring.aggregate({
      _avg: { behaviorScore: true },
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        }
      }
    }),
    // Monitoring compliance (last 7 days)
    prisma.$queryRaw`
      SELECT COUNT(DISTINCT user_id) as monitored_count
      FROM daily_monitoring
      WHERE created_at >= NOW() - INTERVAL '7 days'
    `
  ]);

  return {
    gradeDistribution: gradeDistribution.reduce((acc, item) => {
      acc[item.memberGrade] = item._count.id;
      return acc;
    }, {}),
    spDistribution: spDistribution.reduce((acc, item) => {
      acc[`SP${item.spStatus}`] = item._count.id;
      return acc;
    }, {}),
    recentSP,
    averageBehaviorScore: behaviorTrends._avg.behaviorScore || 0,
    monitoringCompliance
  };
};

// ==================== BENDAHARA DASHBOARD ====================

const getBendaharaDashboardStats = async () => {
  const currentMonth = new Date();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const firstDayOfLastMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);

  const [
    monthlyIncome,
    monthlyExpense,
    lastMonthIncome,
    lastMonthExpense,
    categoryBreakdown,
    recentTransactions,
    iuranCompliance
  ] = await Promise.all([
    // Current month income
    prisma.financialLog.aggregate({
      _sum: { amount: true },
      where: {
        type: 'income',
        createdAt: { gte: firstDayOfMonth }
      }
    }),
    // Current month expense
    prisma.financialLog.aggregate({
      _sum: { amount: true },
      where: {
        type: 'expense',
        createdAt: { gte: firstDayOfMonth }
      }
    }),
    // Last month income
    prisma.financialLog.aggregate({
      _sum: { amount: true },
      where: {
        type: 'income',
        createdAt: { gte: firstDayOfLastMonth, lt: firstDayOfMonth }
      }
    }),
    // Last month expense
    prisma.financialLog.aggregate({
      _sum: { amount: true },
      where: {
        type: 'expense',
        createdAt: { gte: firstDayOfLastMonth, lt: firstDayOfMonth }
      }
    }),
    // Category breakdown
    prisma.financialLog.groupBy({
      by: ['category'],
      _sum: { amount: true },
      where: { createdAt: { gte: firstDayOfMonth } }
    }),
    // Recent transactions
    prisma.financialLog.findMany({
      include: {
        bendahara: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    }),
    // Iuran collection rate
    prisma.financialLog.aggregate({
      _sum: { amount: true },
      where: {
        category: 'iuran',
        createdAt: { gte: firstDayOfMonth }
      }
    })
  ]);

  const balance = (monthlyIncome._sum.amount || 0) - (monthlyExpense._sum.amount || 0);
  const lastMonthBalance = (lastMonthIncome._sum.amount || 0) - (lastMonthExpense._sum.amount || 0);

  return {
    currentMonth: {
      income: monthlyIncome._sum.amount || 0,
      expense: monthlyExpense._sum.amount || 0,
      balance
    },
    lastMonth: {
      income: lastMonthIncome._sum.amount || 0,
      expense: lastMonthExpense._sum.amount || 0,
      balance: lastMonthBalance
    },
    categoryBreakdown: categoryBreakdown.reduce((acc, item) => {
      acc[item.category] = item._sum.amount || 0;
      return acc;
    }, {}),
    recentTransactions,
    iuranCollected: iuranCompliance._sum.amount || 0
  };
};

// ==================== KEPALA KAMAR DASHBOARD ====================

const getKepalaKamarDashboardStats = async (roomId) => {
  const [
    roomMembers,
    todayMonitoring,
    weeklyBehaviorAvg,
    ngajiCompliance,
    hafalanProgress,
    recentViolations
  ] = await Promise.all([
    // Room members count
    prisma.user.count({
      where: { kamarId: roomId, isActive: true }
    }),
    // Today's monitoring
    prisma.dailyMonitoring.findMany({
      where: {
        user: { kamarId: roomId },
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0))
        }
      },
      include: {
        user: { select: { name: true } }
      }
    }),
    // Weekly behavior average
    prisma.dailyMonitoring.aggregate({
      _avg: { behaviorScore: true },
      where: {
        user: { kamarId: roomId },
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      }
    }),
    // Ngaji compliance this week
    prisma.dailyMonitoring.aggregate({
      _count: { id: true },
      where: {
        user: { kamarId: roomId },
        ngajiStatus: true,
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      }
    }),
    // Hafalan progress
    prisma.dailyMonitoring.findMany({
      where: {
        user: { kamarId: roomId },
        hafalanProgress: { not: null }
      },
      select: {
        user: { select: { name: true } },
        hafalanProgress: true
      },
      distinct: ['userId'],
      orderBy: { createdAt: 'desc' }
    }),
    // Recent violations
    prisma.disiplinReport.findMany({
      where: {
        user: { kamarId: roomId }
      },
      include: {
        user: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    })
  ]);

  return {
    roomMembers,
    todayMonitored: todayMonitoring.length,
    pendingMonitoring: roomMembers - todayMonitoring.length,
    weeklyBehaviorAvg: weeklyBehaviorAvg._avg.behaviorScore || 0,
    ngajiCompliance: ngajiCompliance._count.id,
    hafalanProgress,
    recentViolations
  };
};

// ==================== ANGGOTA DASHBOARD ====================

const getAnggotaDashboardStats = async (userId) => {
  const [
    userProfile,
    recentTasks,
    pointHistory,
    activeLoans,
    permitHistory,
    monitoringHistory
  ] = await Promise.all([
    // User profile with grade info
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        memberGrade: true,
        totalTechnicalPoints: true,
        spStatus: true,
        division: { select: { divisionName: true } },
        platform: { select: { platformName: true } }
      }
    }),
    // Recent tasks
    prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5
    }),
    // Point history (last 30 days)
    prisma.pointLog.findMany({
      where: {
        userId,
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        }
      },
      orderBy: { createdAt: 'desc' }
    }),
    // Active loans
    prisma.assetLoan.findMany({
      where: {
        userId,
        status: { in: ['requested', 'borrowed'] }
      },
      include: {
        asset: { select: { assetName: true } }
      }
    }),
    // Permit history
    prisma.nightPermit.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5
    }),
    // Monitoring history (last 7 days)
    prisma.dailyMonitoring.findMany({
      where: {
        userId,
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  // Calculate points needed for next grade
  const gradeThresholds = { A: 1000, B: 500, C: 200, D: 50, E: 0 };
  const currentPoints = userProfile.totalTechnicalPoints;
  const currentGrade = userProfile.memberGrade;
  
  let nextGrade = null;
  let pointsNeeded = 0;
  
  const gradeOrder = ['E', 'D', 'C', 'B', 'A'];
  const currentIndex = gradeOrder.indexOf(currentGrade);
  
  if (currentIndex < gradeOrder.length - 1) {
    nextGrade = gradeOrder[currentIndex + 1];
    pointsNeeded = gradeThresholds[nextGrade] - currentPoints;
  }

  return {
    profile: userProfile,
    recentTasks,
    pointHistory,
    activeLoans,
    permitHistory,
    monitoringHistory,
    progressToNextGrade: {
      currentGrade,
      nextGrade,
      pointsNeeded: Math.max(0, pointsNeeded)
    }
  };
};

// ==================== ANALYTICS ENDPOINTS ====================

const getTaskAnalytics = async (filters = {}) => {
  const { startDate, endDate, divisionId, platformId } = filters;

  const whereClause = {};
  if (startDate && endDate) {
    whereClause.createdAt = {
      gte: new Date(startDate),
      lte: new Date(endDate)
    };
  }
  if (divisionId) whereClause.divisionId = parseInt(divisionId);
  if (platformId) whereClause.platformId = parseInt(platformId);

  const [
    statusDistribution,
    dailyTrends,
    divisionPerformance,
    platformOutput
  ] = await Promise.all([
    prisma.task.groupBy({
      by: ['status'],
      _count: { id: true },
      where: whereClause
    }),
    prisma.$queryRaw`
      SELECT DATE(created_at) as date, 
             COUNT(*) as total,
             COUNT(CASE WHEN status = 'approved_platform' THEN 1 END) as approved
      FROM tasks
      WHERE created_at >= ${startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)}
        AND created_at <= ${endDate || new Date()}
      GROUP BY DATE(created_at)
      ORDER BY date
    `,
    prisma.task.groupBy({
      by: ['divisionId'],
      _count: { id: true },
      _sum: { pointsEarned: true },
      where: { ...whereClause, status: 'approved_platform' }
    }),
    prisma.task.groupBy({
      by: ['platformId'],
      _count: { id: true },
      where: { ...whereClause, status: 'approved_platform' }
    })
  ]);

  return {
    statusDistribution,
    dailyTrends,
    divisionPerformance,
    platformOutput
  };
};

const getGradeDistribution = async () => {
  const distribution = await prisma.user.groupBy({
    by: ['memberGrade', 'divisionId'],
    _count: { id: true },
    where: { isActive: true }
  });

  // Transform data for chart
  const gradeByDivision = {};
  const gradeTotals = { A: 0, B: 0, C: 0, D: 0, E: 0 };

  distribution.forEach(item => {
    if (!gradeByDivision[item.divisionId]) {
      gradeByDivision[item.divisionId] = {};
    }
    gradeByDivision[item.divisionId][item.memberGrade] = item._count.id;
    gradeTotals[item.memberGrade] += item._count.id;
  });

  return {
    byDivision: gradeByDivision,
    totals: gradeTotals
  };
};

const getPointTrends = async (userId = null, days = 30) => {
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  const whereClause = {
    createdAt: { gte: startDate }
  };
  if (userId) whereClause.userId = userId;

  const trends = await prisma.pointLog.groupBy({
    by: ['createdAt'],
    _sum: { amount: true },
    where: whereClause,
    orderBy: { createdAt: 'asc' }
  });

  // Aggregate by date
  const dailyPoints = {};
  trends.forEach(item => {
    const date = item.createdAt.toISOString().split('T')[0];
    dailyPoints[date] = (dailyPoints[date] || 0) + (item._sum.amount || 0);
  });

  return dailyPoints;
};

const getAssetUtilization = async () => {
  const [
    totalAssets,
    currentlyBorrowed,
    utilizationByAsset,
    recentActivity
  ] = await Promise.all([
    prisma.asset.aggregate({
      _sum: { stockTotal: true }
    }),
    prisma.assetLoan.count({
      where: { status: 'borrowed' }
    }),
    prisma.assetLoan.groupBy({
      by: ['assetId'],
      _count: { id: true },
      where: {
        status: { in: ['borrowed', 'returned'] }
      }
    }),
    prisma.assetLoan.findMany({
      include: {
        asset: { select: { assetName: true } },
        user: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    })
  ]);

  return {
    totalAssets: totalAssets._sum.stockTotal || 0,
    currentlyBorrowed,
    utilizationByAsset,
    recentActivity
  };
};

module.exports = {
  getOverviewStats,
  getAdminDashboardStats,
  getKetuaDashboardStats,
  getSDMDashboardStats,
  getBendaharaDashboardStats,
  getKepalaKamarDashboardStats,
  getAnggotaDashboardStats,
  getTaskAnalytics,
  getGradeDistribution,
  getPointTrends,
  getAssetUtilization
};
```

---

## 7. Database Migrations & Seeding

### 7.1 Migration Strategy

1. **Initial Migration**: Create all tables
2. **Seed Data**: Insert default roles, divisions, platforms
3. **Admin User**: Create default admin account

### 7.2 Seed Data

```javascript
// prisma/seeds/roles.seed.js

const roles = [
  {
    roleName: 'Admin',
    permissions: {
      can_manage_users: true,
      can_approve_task: true,
      can_manage_documents: true,
      can_manage_financial: true,
      can_manage_grade: true,
      can_issue_sp: true,
      can_manage_assets: true,
      can_approve_loans: true,
      can_approve_permits: true,
      can_view_wifi: true,
      can_submit_monitoring: true,
      can_submit_task: true,
      can_request_loan: true,
      can_request_permit: true
    }
  },
  {
    roleName: 'Ketua 1',
    permissions: {
      can_approve_task: true,
      can_view_all_tasks: true
    }
  },
  {
    roleName: 'Ketua 2',
    permissions: {
      can_approve_task: true,
      can_view_all_tasks: true,
      can_manage_cyber: true
    }
  },
  {
    roleName: 'Sekretaris',
    permissions: {
      can_manage_documents: true
    }
  },
  {
    roleName: 'Bendahara',
    permissions: {
      can_manage_financial: true
    }
  },
  {
    roleName: 'SDM',
    permissions: {
      can_manage_users: true,
      can_manage_grade: true,
      can_issue_sp: true,
      can_view_reports: true
    }
  },
  {
    roleName: 'Bagian Alat',
    permissions: {
      can_manage_assets: true,
      can_approve_loans: true
    }
  },
  {
    roleName: 'Bagian Keamanan',
    permissions: {
      can_approve_permits: true,
      can_view_wifi: true,
      can_confirm_return: true
    }
  },
  {
    roleName: 'Kepala Kamar',
    permissions: {
      can_submit_monitoring: true,
      can_report_disiplin: true
    }
  },
  {
    roleName: 'Anggota',
    permissions: {
      can_submit_task: true,
      can_request_loan: true,
      can_request_permit: true
    }
  }
];

// prisma/seeds/divisions.seed.js

const divisions = [
  { divisionName: 'Cyber', isCyber: true },
  { divisionName: 'Video', isCyber: false },
  { divisionName: 'Design', isCyber: false },
  { divisionName: 'Photography', isCyber: false },
  { divisionName: 'Jurnalist', isCyber: false },
  { divisionName: 'Audio', isCyber: false }
];

// prisma/seeds/platforms.seed.js

const platforms = [
  { platformName: 'YouTube' },
  { platformName: 'Instagram' },
  { platformName: 'TikTok' },
  { platformName: 'Website' }
];
```

---

## 8. Implementation Roadmap

### Phase 1: Foundation
- [ ] Initialize Node.js project with Express.js
- [ ] Configure PostgreSQL connection
- [ ] Setup Prisma ORM
- [ ] Create database schema and migrations
- [ ] Implement seed data
- [ ] Setup project structure

### Phase 2: Authentication & Authorization
- [ ] Implement JWT authentication
- [ ] Create RBAC middleware
- [ ] Build login/logout endpoints
- [ ] Implement permission checking

### Phase 3: Core Modules
- [ ] User management CRUD
- [ ] Division management
- [ ] Platform management
- [ ] Room management

### Phase 4: Multimedia Module
- [ ] Task submission system
- [ ] Task approval workflow
- [ ] Point calculation system
- [ ] Auto-tiering implementation

### Phase 5: Pondok Module
- [ ] Daily monitoring system
- [ ] Discipline reporting
- [ ] SP issuance system

### Phase 6: Logistics Module
- [ ] Asset management
- [ ] Loan request system
- [ ] Grade-based access control

### Phase 7: Administration Module
- [ ] Financial logging
- [ ] Document management
- [ ] Night permit system

### Phase 8: Report & Export Module
- [ ] PDF generation service (PDFKit)
- [ ] Excel generation service (ExcelJS)
- [ ] User report export
- [ ] Financial report export
- [ ] Monitoring report export
- [ ] Discipline report export
- [ ] Task summary report export
- [ ] Asset loan report export
- [ ] Permit history report export
- [ ] Grade summary report export

### Phase 9: Dashboard Analytics Module
- [ ] Overview statistics endpoint
- [ ] Admin dashboard statistics
- [ ] Ketua dashboard statistics
- [ ] SDM dashboard statistics
- [ ] Bendahara dashboard statistics
- [ ] Kepala Kamar dashboard statistics
- [ ] Anggota dashboard statistics
- [ ] Task analytics with trends
- [ ] Grade distribution analytics
- [ ] Point trends over time
- [ ] Asset utilization statistics
- [ ] Division performance comparison
- [ ] Platform output statistics

### Phase 10: Integration & Testing
- [ ] API documentation (Swagger)
- [ ] Unit tests
- [ ] Integration tests
- [ ] Performance optimization

---

## 9. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client
        WEB[Web Dashboard]
        MOBILE[Mobile App]
    end

    subgraph API Gateway
        EXPRESS[Express.js Server]
        AUTH[Auth Middleware]
        RBAC[RBAC Middleware]
    end

    subgraph Services
        AUTH_SVC[Auth Service]
        USER_SVC[User Service]
        TASK_SVC[Task Service]
        GRADE_SVC[Grade Service]
        ASSET_SVC[Asset Service]
        PERMIT_SVC[Permit Service]
        FINANCE_SVC[Financial Service]
        DOC_SVC[Document Service]
    end

    subgraph Database
        PG[(PostgreSQL)]
    end

    subgraph Storage
        UPLOAD[File Storage]
    end

    WEB --> EXPRESS
    MOBILE --> EXPRESS
    EXPRESS --> AUTH
    AUTH --> RBAC
    RBAC --> AUTH_SVC
    RBAC --> USER_SVC
    RBAC --> TASK_SVC
    RBAC --> GRADE_SVC
    RBAC --> ASSET_SVC
    RBAC --> PERMIT_SVC
    RBAC --> FINANCE_SVC
    RBAC --> DOC_SVC
    
    AUTH_SVC --> PG
    USER_SVC --> PG
    TASK_SVC --> PG
    GRADE_SVC --> PG
    ASSET_SVC --> PG
    PERMIT_SVC --> PG
    FINANCE_SVC --> PG
    DOC_SVC --> PG
    
    TASK_SVC --> UPLOAD
    DOC_SVC --> UPLOAD
```

---

## 10. Environment Configuration

```env
# .env.example

# Server
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/erp_multimedia

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# Logging
LOG_LEVEL=debug
```

---

## 11. Dependencies

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "@prisma/client": "^5.0.0",
    "jsonwebtoken": "^9.0.0",
    "bcrypt": "^5.1.0",
    "joi": "^17.9.0",
    "multer": "^1.4.5-lts.1",
    "dotenv": "^16.0.0",
    "cors": "^2.8.5",
    "helmet": "^7.0.0",
    "morgan": "^1.10.0",
    "swagger-ui-express": "^5.0.0",
    "yamljs": "^0.3.0",
    "pdfkit": "^0.14.0",
    "exceljs": "^4.4.0"
  },
  "devDependencies": {
    "prisma": "^5.0.0",
    "nodemon": "^3.0.0",
    "jest": "^29.5.0",
    "supertest": "^6.3.0"
  }
}
    "morgan": "^1.10.0",
    "swagger-ui-express": "^5.0.0",
    "yamljs": "^0.3.0"
  },
  "devDependencies": {
    "prisma": "^5.0.0",
    "nodemon": "^3.0.0",
    "jest": "^29.5.0",
    "supertest": "^6.3.0"
  }
}
```

---

## Next Steps

1. Review and approve this backend plan
2. Switch to Code mode to begin implementation
3. Start with Phase 1: Foundation setup
