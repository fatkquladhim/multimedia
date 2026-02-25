// Data Migration Script
// This script migrates existing data to match the new schema
// Run this BEFORE applying Prisma migration

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Starting data migration...');

  // ============================================
  // 1. MIGRATE USERS - Add nim and joinDate
  // ============================================
  console.log('\n1. Migrating Users...');
  const users = await prisma.user.findMany();
  
  for (const user of users) {
    // Generate NIM from email or create a unique one
    const nim = user.email.split('@')[0] || `U${String(user.id).padStart(6, '0')}`;
    
    await prisma.user.update({
      where: { id: user.id },
      data: {
        nim: nim,
        joinDate: user.createdAt,
      }
    });
  }
  console.log(`   Migrated ${users.length} users`);

  // ============================================
  // 2. MIGRATE TASKS - Status and new fields
  // ============================================
  console.log('\n2. Migrating Tasks...');
  const tasks = await prisma.task.findMany();
  
  for (const task of tasks) {
    // Map old status to new status
    let newStatus = 'pending';
    switch (task.status) {
      case 'pending':
        newStatus = 'pending';
        break;
      case 'approved_division':
        newStatus = 'in_progress';
        break;
      case 'approved_platform':
        newStatus = 'approved';
        break;
      case 'rejected':
        newStatus = 'rejected';
        break;
    }

    // Create task assignment for existing task
    await prisma.$executeRaw`
      INSERT INTO task_assignments (task_id, user_id, created_at)
      VALUES (${task.id}, ${task.userId}, NOW())
      ON CONFLICT DO NOTHING
    `;

    // Update task status
    await prisma.$executeRaw`
      UPDATE tasks 
      SET status = ${newStatus}::text,
          type = 'regular'::text,
          priority = 'medium'::text
      WHERE id = ${task.id}
    `;
  }
  console.log(`   Migrated ${tasks.length} tasks`);

  // ============================================
  // 3. MIGRATE ASSETS - Add code and new fields
  // ============================================
  console.log('\n3. Migrating Assets...');
  const assets = await prisma.asset.findMany();
  
  for (const asset of assets) {
    const code = `AST-${String(asset.id).padStart(5, '0')}`;
    
    await prisma.$executeRaw`
      UPDATE assets 
      SET code = ${code},
          category = 'other'::text,
          status = CASE 
            WHEN stock_available > 0 THEN 'available'::text 
            ELSE 'in_use'::text 
          END,
          condition = 'good'::text
      WHERE id = ${asset.id}
    `;
  }
  console.log(`   Migrated ${assets.length} assets`);

  // ============================================
  // 4. MIGRATE ASSET LOANS - Status and new fields
  // ============================================
  console.log('\n4. Migrating Asset Loans...');
  const loans = await prisma.assetLoan.findMany();
  
  for (const loan of loans) {
    // Map old status to new status
    let newStatus = 'pending';
    switch (loan.status) {
      case 'requested':
        newStatus = 'pending';
        break;
      case 'borrowed':
        newStatus = 'active';
        break;
      case 'returned':
        newStatus = 'returned';
        break;
      case 'rejected':
        newStatus = 'rejected';
        break;
    }

    await prisma.$executeRaw`
      UPDATE asset_loans 
      SET status = ${newStatus}::text,
          quantity = 1,
          purpose = 'General use'
      WHERE id = ${loan.id}
    `;
  }
  console.log(`   Migrated ${loans.length} asset loans`);

  // ============================================
  // 5. MIGRATE FINANCIAL LOGS - Category and new fields
  // ============================================
  console.log('\n5. Migrating Financial Logs...');
  const financialLogs = await prisma.financialLog.findMany();
  
  for (const log of financialLogs) {
    // Map old category to new category
    let newCategory = 'lainnya';
    switch (log.category) {
      case 'iuran':
        newCategory = 'kas_bulanan';
        break;
      case 'sewa_alat':
        newCategory = 'peralatan';
        break;
      case 'operasional':
        newCategory = 'operasional';
        break;
      case 'lainnya':
        newCategory = 'lainnya';
        break;
    }

    await prisma.$executeRaw`
      UPDATE financial_logs 
      SET category = ${newCategory}::text,
          date = created_at,
          status = 'approved'::text
      WHERE id = ${log.id}
    `;
  }
  console.log(`   Migrated ${financialLogs.length} financial logs`);

  // ============================================
  // 6. MIGRATE DOCUMENTS - Type and new fields
  // ============================================
  console.log('\n6. Migrating Documents...');
  const documents = await prisma.document.findMany();
  
  for (const doc of documents) {
    // Map old type to new type
    let newType = 'lainnya';
    switch (doc.type) {
      case 'surat_masuk':
      case 'surat_keluar':
        newType = 'surat';
        break;
      case 'notulensi':
        newType = 'laporan';
        break;
    }

    await prisma.$executeRaw`
      UPDATE documents 
      SET type = ${newType}::text,
          status = 'approved'::text,
          file_type = 'unknown',
          file_size = 0,
          version = 1
      WHERE id = ${doc.id}
    `;
  }
  console.log(`   Migrated ${documents.length} documents`);

  // ============================================
  // 7. MIGRATE NIGHT PERMITS - Type and status
  // ============================================
  console.log('\n7. Migrating Night Permits...');
  const permits = await prisma.nightPermit.findMany();
  
  for (const permit of permits) {
    // Map old type to new type
    let newType = 'night_permit';
    switch (permit.permitType) {
      case 'tugas':
        newType = 'night_permit';
        break;
      case 'pribadi':
        newType = 'overnight';
        break;
      case 'darurat':
        newType = 'special';
        break;
    }

    // Map old status to new status
    let newStatus = 'pending';
    switch (permit.status) {
      case 'pending':
        newStatus = 'pending';
        break;
      case 'approved':
        newStatus = 'approved';
        break;
      case 'rejected':
        newStatus = 'rejected';
        break;
      case 'expired':
        newStatus = 'completed';
        break;
    }

    await prisma.$executeRaw`
      UPDATE night_permits 
      SET permit_type = ${newType}::text,
          status = ${newStatus}::text
      WHERE id = ${permit.id}
    `;
  }
  console.log(`   Migrated ${permits.length} night permits`);

  // ============================================
  // 8. MIGRATE DISIPLIN REPORTS - Violation type and new fields
  // ============================================
  console.log('\n8. Migrating Disiplin Reports...');
  const reports = await prisma.disiplinReport.findMany();
  
  for (const report of reports) {
    // Map old violation type to new type
    // Note: This is a semantic change from severity to type
    let newType = 'violation';
    switch (report.violationType) {
      case 'ringan':
      case 'sedang':
      case 'berat':
        newType = 'violation';
        break;
    }

    await prisma.$executeRaw`
      UPDATE disiplin_reports 
      SET violation_type = ${newType}::text,
          status = 'active'::text
      WHERE id = ${report.id}
    `;
  }
  console.log(`   Migrated ${reports.length} disiplin reports`);

  // ============================================
  // 9. MIGRATE DIVISIONS - Add new fields
  // ============================================
  console.log('\n9. Migrating Divisions...');
  const divisions = await prisma.division.findMany();
  
  for (const division of divisions) {
    await prisma.$executeRaw`
      UPDATE divisions 
      SET color = '#6B7280',
          "order" = ${division.id}
      WHERE id = ${division.id}
    `;
  }
  console.log(`   Migrated ${divisions.length} divisions`);

  // ============================================
  // 10. MIGRATE PLATFORMS - Add new fields
  // ============================================
  console.log('\n10. Migrating Platforms...');
  const platforms = await prisma.platform.findMany();
  
  for (const platform of platforms) {
    await prisma.$executeRaw`
      UPDATE platforms 
      SET type = 'other'::text,
          color = '#6B7280'
      WHERE id = ${platform.id}
    `;
  }
  console.log(`   Migrated ${platforms.length} platforms`);

  // ============================================
  // 11. MIGRATE ROOMS - Add new fields
  // ============================================
  console.log('\n11. Migrating Rooms...');
  const rooms = await prisma.room.findMany();
  
  for (const room of rooms) {
    await prisma.$executeRaw`
      UPDATE rooms 
      SET capacity = 2,
          status = 'available'::text,
          floor = 1
      WHERE id = ${room.id}
    `;
  }
  console.log(`   Migrated ${rooms.length} rooms`);

  // ============================================
  // 12. MIGRATE DAILY MONITORING - Restructure
  // ============================================
  console.log('\n12. Migrating Daily Monitoring...');
  // This is a complex migration - we need to restructure the data
  // For now, we'll keep the old data and create new structure
  
  // Get old monitoring data
  const oldMonitoring = await prisma.$queryRaw`
    SELECT * FROM daily_monitoring
  `;
  
  console.log(`   Note: Daily Monitoring requires manual migration`);
  console.log(`   Found ${oldMonitoring.length} old monitoring records`);
  console.log(`   These will need to be manually migrated to the new structure`);

  console.log('\n============================================');
  console.log('Data migration completed!');
  console.log('============================================');
  console.log('\nNext steps:');
  console.log('1. Review the migrated data');
  console.log('2. Run: npx prisma migrate dev --name align_with_frontend');
  console.log('3. Update backend services to match new schema');
  console.log('4. Test all API endpoints');
}

main()
  .catch((e) => {
    console.error('Migration error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });