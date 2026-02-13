# API Testing with Newman

This directory contains Postman collection and environment files for API testing.

## Files

- `erp-api-collection.json` - Postman collection with all API endpoints
- `erp-api-environment.json` - Environment variables for testing
- `reports/` - Generated HTML test reports

## Prerequisites

1. PostgreSQL database running
2. Database migrated and seeded:
   ```bash
   cd backend
   npx prisma migrate dev
   npm run prisma:seed
   ```

## Running Tests

### Step 1: Start the server

```bash
cd backend
npm run dev
```

The server should be running on `http://localhost:3000`

### Step 2: Run API tests (in a new terminal)

```bash
cd backend
npm run test:api
```

This will:
1. Run all API tests from the collection
2. Generate an HTML report at `tests/reports/api-test-report.html`

### Alternative: CI/CD mode (JSON output)

```bash
npm run test:api:ci
```

This generates a JSON report instead of HTML.

## Test Coverage

The collection tests the following modules:

1. **Authentication**
   - Login Admin
   - Get Profile

2. **Divisions**
   - Get All Divisions
   - Create Division

3. **Platforms**
   - Get All Platforms

4. **Rooms**
   - Get All Rooms

5. **Users**
   - Get All Users
   - Create User

6. **Tasks**
   - Submit Task
   - Get My Tasks
   - Approve Task (Division)
   - Approve Task (Platform)

7. **Points**
   - Get My Points
   - Get Point Logs

8. **Assets**
   - Get All Assets
   - Create Asset

9. **Loans**
   - Request Loan
   - Get My Loans

10. **Night Permits**
    - Submit Permit
    - Get Active Permits

11. **Financial**
    - Get Financial Logs
    - Create Financial Log

12. **Documents**
    - Get Documents
    - Create Document

13. **Monitoring**
    - Create Daily Monitoring

14. **Dashboard**
    - Get Dashboard

15. **API Info**
    - Get API Info

## Viewing Reports

After running tests, open the HTML report:

```bash
# Windows
start tests/reports/api-test-report.html

# macOS
open tests/reports/api-test-report.html

# Linux
xdg-open tests/reports/api-test-report.html
```

## Customizing Tests

### Change Base URL

Edit `erp-api-environment.json`:

```json
{
  "key": "baseUrl",
  "value": "http://your-server:port/api"
}
```

### Add New Tests

Edit `erp-api-collection.json` to add new request items.

## Troubleshooting

### "Connection refused" errors
- Ensure the server is running on the correct port
- Check the `baseUrl` in environment file

### "Unauthorized" errors
- The collection automatically saves the auth token from login
- Make sure the login test runs first

### "Not found" errors
- Run database migrations: `npx prisma migrate dev`
- Run seed data: `npm run prisma:seed`
