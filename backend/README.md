# ERP Multimedia & Organization Backend

Backend API untuk sistem manajemen multimedia terintegrasi dengan sistem kedisiplinan asrama (Pondok).

## Tech Stack

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT
- **Validation**: Joi
- **File Export**: PDFKit, ExcelJS

## Project Structure

```
backend/
├── src/
│   ├── controllers/     # Request handlers
│   ├── middlewares/     # Auth, RBAC, validation
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Helper functions
│   ├── validators/      # Input validation schemas
│   ├── app.js           # Express app setup
│   └── index.js         # Server entry point
├── prisma/
│   ├── schema.prisma    # Database schema
│   ├── migrations/      # Migration files
│   └── seed.js          # Seed data
├── uploads/             # File storage
├── .env                 # Environment variables
└── package.json
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env` and update the values:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/erp_multimedia"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="24h"
```

### 3. Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed initial data
npm run prisma:seed
```

### 4. Run Server

```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register (Admin only)
- `GET /api/auth/me` - Get current user
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout

### Users
- `GET /api/users` - List users
- `GET /api/users/:id` - Get user detail
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Deactivate user

### Divisions
- `GET /api/divisions` - List divisions
- `POST /api/divisions` - Create division
- `PUT /api/divisions/:id` - Update division
- `DELETE /api/divisions/:id` - Delete division

### Tasks
- `GET /api/tasks` - List tasks
- `POST /api/tasks` - Submit task
- `POST /api/tasks/:id/approve-division` - Approve by division
- `POST /api/tasks/:id/approve-platform` - Approve by platform
- `POST /api/tasks/:id/reject` - Reject task

### Assets
- `GET /api/assets` - List assets
- `POST /api/assets` - Create asset
- `POST /api/loans` - Request loan
- `POST /api/loans/:id/approve` - Approve loan

### Permits
- `POST /api/permits` - Submit permit
- `GET /api/permits` - List permits
- `POST /api/permits/:id/approve` - Approve permit
- `POST /api/permits/:id/confirm-return` - Confirm return

### Reports
- `GET /api/reports/users/pdf` - Export users to PDF
- `GET /api/reports/users/excel` - Export users to Excel
- `GET /api/reports/financial/pdf` - Export financial report
- `GET /api/reports/financial/excel` - Export financial to Excel

### Dashboard
- `GET /api/dashboard/overview` - Overview statistics
- `GET /api/dashboard/admin-stats` - Admin dashboard
- `GET /api/dashboard/sdm-stats` - SDM dashboard
- `GET /api/dashboard/bendahara-stats` - Bendahara dashboard

## User Roles

| Role | Description |
|------|-------------|
| Admin | Full system access |
| Ketua 1 | Manages all divisions except Cyber |
| Ketua 2 | Manages Cyber division only |
| Sekretaris | Document management |
| Bendahara | Financial management |
| SDM | User management, grades, SP |
| Bagian Alat | Asset management |
| Bagian Keamanan | Permits, WiFi, security |
| Kepala Kamar | Daily monitoring |
| Anggota | Task submission, loan requests |

## Default Credentials

After running seed:

| Email | Password | Role |
|-------|----------|------|
| admin@erp.com | admin123 | Admin |
| ketua1@erp.com | ketua123 | Ketua 1 |
| ketua2@erp.com | ketua123 | Ketua 2 |
| sdm@erp.com | sdm123 | SDM |
| bendahara@erp.com | bendahara123 | Bendahara |
| anggota@erp.com | anggota123 | Anggota |

## License

ISC
