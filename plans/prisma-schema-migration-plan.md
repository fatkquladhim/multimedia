# Prisma Schema Migration Plan

## Frontend-First Approach: Update Backend to Match Frontend Types

**Created:** 2026-02-17  
**Approach:** Frontend-First (Update Prisma schema to match frontend TypeScript types)

---

## Overview

This plan outlines the migration of the backend Prisma schema to align with frontend TypeScript type definitions. This approach requires database migrations and updates to backend services.

---

## Migration Phases

### Phase 1: Enum Updates (Low Risk)
### Phase 2: Model Field Additions (Medium Risk)
### Phase 3: Model Restructure (High Risk)
### Phase 4: Backend Service Updates
### Phase 5: Testing & Validation

---

## Phase 1: Enum Updates

### 1.1 TaskStatus Enum

**Current (Backend):**
```prisma
enum TaskStatus {
  pending
  approved_division
  approved_platform
  rejected
}
```

**Target (Frontend):**
```prisma
enum TaskStatus {
  pending
  in_progress
  submitted
  approved
  rejected
}
```

**Migration Strategy:**
1. Add new enum values: `in_progress`, `submitted`, `approved`
2. Create data migration script to map existing values:
   - `pending` -> `pending`
   - `approved_division` -> `in_progress` (or `submitted`)
   - `approved_platform` -> `approved`
   - `rejected` -> `rejected`
3. Remove old enum values after data migration

### 1.2 LoanStatus Enum

**Current (Backend):**
```prisma
enum LoanStatus {
  requested
  borrowed
  returned
  rejected
}
```

**Target (Frontend):**
```prisma
enum LoanStatus {
  pending
  approved
  rejected
  active
  returned
  overdue
}
```

**Migration Strategy:**
1. Add new enum values: `pending`, `approved`, `active`, `overdue`
2. Map existing values:
   - `requested` -> `pending`
   - `borrowed` -> `active`
   - `returned` -> `returned`
   - `rejected` -> `rejected`
3. Remove old values after migration

### 1.3 ViolationType Enum

**Current (Backend):**
```prisma
enum ViolationType {
  ringan
  sedang
  berat
}
```

**Target (Frontend):**
```prisma
enum ViolationType {
  late
  absent
  violation
  other
}
```

**Migration Strategy:**
1. This is a semantic change (severity vs type)
2. Map existing values:
   - `ringan` -> `violation` (default)
   - `sedang` -> `violation` (default)
   - `berat` -> `violation` (default)
3. Consider adding a separate `ViolationSeverity` enum if needed

### 1.4 FinancialCategory Enum

**Current (Backend):**
```prisma
enum FinancialCategory {
  iuran
  sewa_alat
  operasional
  lainnya
}
```

**Target (Frontend):**
```prisma
enum FinancialCategory {
  kas_bulanan
  kas_tambahan
  operasional
  peralatan
  acara
  lainnya
}
```

**Migration Strategy:**
1. Map existing values:
   - `iuran` -> `kas_bulanan`
   - `sewa_alat` -> `peralatan`
   - `operasional` -> `operasional`
   - `lainnya` -> `lainnya`
2. Add new values: `kas_tambahan`, `acara`

### 1.5 DocType Enum

**Current (Backend):**
```prisma
enum DocType {
  surat_masuk
  surat_keluar
  notulensi
}
```

**Target (Frontend):**
```prisma
enum DocType {
  proposal
  laporan
  surat
  proposal_acara
  lainnya
}
```

**Migration Strategy:**
1. Map existing values:
   - `surat_masuk` -> `surat`
   - `surat_keluar` -> `surat`
   - `notulensi` -> `laporan`
2. Add new values: `proposal`, `proposal_acara`, `lainnya`

### 1.6 PermitType Enum

**Current (Backend):**
```prisma
enum PermitType {
  tugas
  pribadi
  darurat
}
```

**Target (Frontend):**
```prisma
enum PermitType {
  night_permit
  overnight
  weekend
  special
}
```

**Migration Strategy:**
1. Map existing values:
   - `tugas` -> `night_permit`
   - `pribadi` -> `overnight`
   - `darurat` -> `special`
2. Add new value: `weekend`

### 1.7 PermitStatus Enum

**Current (Backend):**
```prisma
enum PermitStatus {
  pending
  approved
  rejected
  expired
}
```

**Target (Frontend):**
```prisma
enum PermitStatus {
  pending
  approved
  rejected
  active
  completed
  cancelled
}
```

**Migration Strategy:**
1. Add new values: `active`, `completed`, `cancelled`
2. Keep `expired` or map to `completed`?

---

## Phase 2: Model Field Additions

### 2.1 User Model

**Fields to Add:**
```prisma
model User {
  // ... existing fields
  nim           String    @unique                    // NEW: Student ID
  phone         String?                              // NEW: Phone number
  profileImage  String?   @map("profile_image")      // NEW: Profile image URL
  joinDate      DateTime  @map("join_date")          // NEW: Join date
}
```

**Migration Steps:**
1. Add `nim` field with unique constraint
2. Generate unique NIM values for existing users (or allow null temporarily)
3. Add `phone`, `profileImage`, `joinDate` as nullable
4. Set `joinDate` to `createdAt` for existing users

### 2.2 Task Model

**Fields to Add:**
```prisma
model Task {
  // ... existing fields
  type        TaskType     @default(regular)        // NEW
  priority    TaskPriority @default(medium)         // NEW
  dueDate     DateTime?    @map("due_date")         // NEW
  assignedTo  AssignedTo[]                          // NEW: Relation
}

// NEW: Many-to-many for task assignments
model AssignedTo {
  taskId  Int
  userId  Int
  task    Task @relation(fields: [taskId], references: [id])
  user    User @relation(fields: [userId], references: [id])
  
  @@unique([taskId, userId])
  @@map("task_assignments")
}

// NEW: TaskType enum
enum TaskType {
  regular
  project
  event
  training
}

// NEW: TaskPriority enum
enum TaskPriority {
  low
  medium
  high
  urgent
}
```

**Migration Steps:**
1. Add `TaskType` and `TaskPriority` enums
2. Add `type` and `priority` with defaults
3. Add `dueDate` as nullable
4. Create `AssignedTo` junction table
5. Migrate existing `userId` to `AssignedTo` records

### 2.3 Asset Model

**Fields to Add:**
```prisma
model Asset {
  // ... existing fields
  code          String      @unique                   // NEW: Asset code
  category      AssetCategory @default(other)         // NEW
  status        AssetStatus   @default(available)     // NEW
  condition     AssetCondition @default(good)         // NEW
  location      String?                               // NEW
  purchaseDate  DateTime?   @map("purchase_date")     // NEW
  purchasePrice Decimal?    @map("purchase_price")    // NEW
  currentValue  Decimal?    @map("current_value")     // NEW
  image         String?                               // NEW
  notes         String?     @db.Text                  // NEW
}

// NEW: AssetCategory enum
enum AssetCategory {
  electronics
  furniture
  equipment
  vehicle
  other
}

// NEW: AssetStatus enum
enum AssetStatus {
  available
  in_use
  maintenance
  damaged
  lost
}

// NEW: AssetCondition enum
enum AssetCondition {
  new
  good
  fair
  poor
}
```

### 2.4 AssetLoan Model

**Fields to Add:**
```prisma
model AssetLoan {
  // ... existing fields
  quantity          Int       @default(1)             // NEW
  purpose           String                            // NEW
  rejectionReason   String?   @map("rejection_reason") // NEW
}
```

### 2.5 FinancialLog Model

**Fields to Add:**
```prisma
model FinancialLog {
  // ... existing fields
  date        DateTime  @map("date")                  // NEW
  approvedBy  Int?      @map("approved_by")           // NEW
  status      FinancialStatus @default(pending)       // NEW
  notes       String?   @db.Text                      // NEW
}

// NEW: FinancialStatus enum
enum FinancialStatus {
  pending
  approved
  rejected
}
```

### 2.6 Document Model

**Fields to Add:**
```prisma
model Document {
  // ... existing fields
  description  String?    @db.Text                    // NEW
  status       DocStatus  @default(draft)             // NEW
  fileType     String     @map("file_type")           // NEW
  fileSize     Int        @map("file_size")           // NEW
  version      Int        @default(1)                 // NEW
  reviewedBy   Int?       @map("reviewed_by")         // NEW
  reviewedAt   DateTime?  @map("reviewed_at")         // NEW
  tags         Json?                                  // NEW: Array of strings
  notes        String?    @db.Text                    // NEW
}

// NEW: DocStatus enum
enum DocStatus {
  draft
  pending_review
  approved
  rejected
  archived
}
```

### 2.7 NightPermit Model

**Fields to Add:**
```prisma
model NightPermit {
  // ... existing fields
  emergencyContact  String?   @map("emergency_contact") // NEW
  approvedAt        DateTime? @map("approved_at")       // NEW
  notes             String?   @db.Text                  // NEW
}
```

### 2.8 DisiplinReport Model

**Fields to Add:**
```prisma
model DisiplinReport {
  // ... existing fields
  status      SPStatus   @default(active)             // NEW
  validUntil  DateTime?  @map("valid_until")          // NEW
  notes       String?    @db.Text                      // NEW
}

// NEW: SPStatus enum
enum SPStatus {
  active
  expired
  revoked
}
```

### 2.9 Division Model

**Fields to Add:**
```prisma
model Division {
  // ... existing fields
  description  String?    @db.Text                    // NEW
  color        String     @default("#000000")         // NEW
  icon         String?                                // NEW
  order        Int        @default(0)                 // NEW
  isActive     Boolean    @default(true) @map("is_active") // NEW
}
```

### 2.10 Platform Model

**Fields to Add:**
```prisma
model Platform {
  // ... existing fields
  type        PlatformType @default(other)            // NEW
  description String?     @db.Text                    // NEW
  divisionId  Int?        @map("division_id")         // NEW
  url         String?                                 // NEW
  icon        String?                                 // NEW
  color       String      @default("#000000")         // NEW
  isActive    Boolean     @default(true) @map("is_active") // NEW
}

// NEW: PlatformType enum
enum PlatformType {
  youtube
  instagram
  tiktok
  website
  podcast
  other
}
```

### 2.11 Room Model

**Fields to Add:**
```prisma
model Room {
  // ... existing fields
  capacity    Int        @default(2)                  // NEW
  status      RoomStatus @default(available)          // NEW
  facilities  Json?                                   // NEW: Array of strings
  floor       Int        @default(1)                  // NEW
  notes       String?    @db.Text                      // NEW
}

// NEW: RoomStatus enum
enum RoomStatus {
  available
  occupied
  maintenance
}
```

---

## Phase 3: Model Restructure (High Risk)

### 3.1 DailyMonitoring Model - Complete Restructure

**Current (Backend):**
```prisma
model DailyMonitoring {
  id               Int      @id @default(autoincrement())
  userId           Int      @map("user_id")
  user             User      @relation(fields: [userId], references: [id])
  checkerId        Int      @map("checker_id")
  checker          User      @relation("Checker", fields: [checkerId], references: [id])
  ngajiStatus      Boolean  @default(false) @map("ngaji_status")
  hafalanProgress  String?  @map("hafalan_progress") @db.Text
  behaviorScore    Int      @default(5) @map("behavior_score")
  note             String?  @db.Text
  createdAt        DateTime @default(now())
  
  @@unique([userId, createdAt])
  @@map("daily_monitoring")
}
```

**Target (Frontend):**
```prisma
model DailyMonitoring {
  id          Int           @id @default(autoincrement())
  date        DateTime      @map("date")
  time        MonitoringTime @map("time")
  roomId      Int           @map("room_id")
  room        Room          @relation(fields: [roomId], references: [id])
  recordedBy  Int           @map("recorded_by")
  recorder    User          @relation("MonitoringRecorder", fields: [recordedBy], references: [id])
  notes       String?       @db.Text
  records     MonitoringRecord[]
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt @map("updated_at")
  
  @@unique([date, time, roomId])
  @@map("daily_monitoring")
}

model MonitoringRecord {
  id            Int              @id @default(autoincrement())
  monitoringId  Int              @map("monitoring_id")
  monitoring    DailyMonitoring  @relation(fields: [monitoringId], references: [id])
  userId        Int              @map("user_id")
  user          User             @relation(fields: [userId], references: [id])
  status        MonitoringStatus @default(present)
  notes         String?          @db.Text
  
  @@map("monitoring_records")
}

enum MonitoringTime {
  morning
  afternoon
  evening
  night
}

enum MonitoringStatus {
  present
  absent
  late
  permission
  sick
}
```

**Migration Strategy:**
1. Create new tables: `DailyMonitoring` (restructured) and `MonitoringRecord`
2. Rename existing table to `daily_monitoring_old`
3. Create data migration script to convert old data
4. Drop old table after verification

---

## Phase 4: Backend Service Updates

### Files to Update:

1. **Controllers:**
   - [`backend/src/controllers/user.controller.js`](backend/src/controllers/user.controller.js)
   - [`backend/src/controllers/task.controller.js`](backend/src/controllers/task.controller.js)
   - [`backend/src/controllers/asset.controller.js`](backend/src/controllers/asset.controller.js)
   - [`backend/src/controllers/loan.controller.js`](backend/src/controllers/loan.controller.js)
   - [`backend/src/controllers/financial.controller.js`](backend/src/controllers/financial.controller.js)
   - [`backend/src/controllers/document.controller.js`](backend/src/controllers/document.controller.js)
   - [`backend/src/controllers/permit.controller.js`](backend/src/controllers/permit.controller.js)
   - [`backend/src/controllers/monitoring.controller.js`](backend/src/controllers/monitoring.controller.js)
   - [`backend/src/controllers/disiplin.controller.js`](backend/src/controllers/disiplin.controller.js)
   - [`backend/src/controllers/division.controller.js`](backend/src/controllers/division.controller.js)
   - [`backend/src/controllers/platform.controller.js`](backend/src/controllers/platform.controller.js)
   - [`backend/src/controllers/room.controller.js`](backend/src/controllers/room.controller.js)

2. **Services:**
   - All corresponding service files

3. **Routes:**
   - Update validation schemas if needed

---

## Phase 5: Testing & Validation

### Test Checklist:

- [ ] All enum values work correctly
- [ ] New fields are properly handled in CRUD operations
- [ ] API responses match frontend type expectations
- [ ] Existing data migrated correctly
- [ ] No data loss during migration
- [ ] All API tests pass
- [ ] Frontend can properly consume API responses

---

## Migration Execution Order

```mermaid
flowchart TD
    A[1. Backup Database] --> B[2. Update Enums]
    B --> C[3. Add New Fields Nullable]
    C --> D[4. Migrate Existing Data]
    D --> E[5. Make Fields Required]
    E --> F[6. Restructure DailyMonitoring]
    F --> G[7. Update Backend Services]
    G --> H[8. Run API Tests]
    H --> I[9. Frontend Integration Test]
    I --> J[10. Deploy]
```

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Data loss during migration | Medium | High | Full database backup, test on staging first |
| Breaking existing API consumers | High | High | Version API, maintain backward compatibility |
| Enum value mapping errors | Medium | Medium | Create mapping table, verify counts before/after |
| DailyMonitoring restructure failure | High | High | Keep old table as backup, gradual migration |
| Performance degradation | Low | Medium | Add indexes on new fields |

---

## Rollback Plan

1. Keep backup of original database
2. Keep old `daily_monitoring` table renamed (don't drop immediately)
3. Document all changes for quick reversal
4. Test rollback procedure on staging

---

## Estimated Timeline

| Phase | Tasks |
|-------|-------|
| Phase 1: Enum Updates | 7 enum migrations |
| Phase 2: Field Additions | 11 model updates |
| Phase 3: Model Restructure | 1 major restructure |
| Phase 4: Service Updates | 12 controllers + services |
| Phase 5: Testing | All endpoints |

---

## Next Action

Switch to **Code mode** to begin implementing the Prisma schema changes, starting with Phase 1 (Enum Updates) as it has the lowest risk.