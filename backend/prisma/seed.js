const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

// Role seed data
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
      can_request_permit: true,
      can_view_reports: true,
      can_export_reports: true,
      can_manage_security: true,
      can_manage_sdm: true
    }
  },
  {
    roleName: 'Ketua 1',
    permissions: {
      can_approve_task: true,
      can_view_all_tasks: true,
      can_view_reports: true
    }
  },
  {
    roleName: 'Ketua 2',
    permissions: {
      can_approve_task: true,
      can_view_all_tasks: true,
      can_manage_cyber: true,
      can_view_reports: true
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
      can_manage_financial: true,
      can_view_reports: true,
      can_export_reports: true
    }
  },
  {
    roleName: 'SDM',
    permissions: {
      can_manage_users: true,
      can_manage_grade: true,
      can_issue_sp: true,
      can_view_reports: true,
      can_export_reports: true
    }
  },
  {
    roleName: 'Bagian Alat',
    permissions: {
      can_manage_assets: true,
      can_approve_loans: true,
      can_view_reports: true
    }
  },
  {
    roleName: 'Bagian Keamanan',
    permissions: {
      can_approve_permits: true,
      can_view_wifi: true,
      can_confirm_return: true,
      can_view_reports: true,
      can_manage_security: true
    }
  },
  {
    roleName: 'Kepala Kamar',
    permissions: {
      can_submit_monitoring: true,
      can_report_disiplin: true,
      can_view_reports: true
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

// Division seed data - UPDATED with new fields
const divisions = [
  { divisionName: 'Cyber', isCyber: true, description: 'Cyber Security Division', color: '#EF4444', icon: 'shield', order: 1 },
  { divisionName: 'Video', isCyber: false, description: 'Video Production Division', color: '#3B82F6', icon: 'video', order: 2 },
  { divisionName: 'Design', isCyber: false, description: 'Graphic Design Division', color: '#8B5CF6', icon: 'palette', order: 3 },
  { divisionName: 'Photography', isCyber: false, description: 'Photography Division', color: '#10B981', icon: 'camera', order: 4 },
  { divisionName: 'Audio', isCyber: false, description: 'Audio Engineering Division', color: '#F59E0B', icon: 'music', order: 5 }
];

// Platform seed data - UPDATED with new fields
const platforms = [
  { platformName: 'YouTube', type: 'youtube', description: 'YouTube Channel', color: '#FF0000', url: 'https://youtube.com/@mmchannel' },
  { platformName: 'Instagram', type: 'instagram', description: 'Instagram Account', color: '#E4405F', url: 'https://instagram.com/mmpage' },
  { platformName: 'TikTok', type: 'tiktok', description: 'TikTok Account', color: '#000000', url: 'https://tiktok.com/@mmpage' },
  { platformName: 'Website', type: 'website', description: 'Official Website', color: '#3B82F6', url: 'https://mm-website.com' }
];

// Room seed data - UPDATED with new fields
const rooms = [
  { roomName: 'Kamar 1', capacity: 4, status: 'available', floor: 1, facilities: ['AC', 'Kamar Mandi Dalam'] },
  { roomName: 'Kamar 2', capacity: 4, status: 'available', floor: 1, facilities: ['AC', 'Kamar Mandi Dalam'] },
  { roomName: 'Kamar 3', capacity: 3, status: 'available', floor: 2, facilities: ['AC', 'Kamar Mandi Luar'] },
  { roomName: 'Kamar 4', capacity: 3, status: 'available', floor: 2, facilities: ['AC', 'Kamar Mandi Luar'] },
  { roomName: 'Kamar 5', capacity: 2, status: 'available', floor: 3, facilities: ['AC', 'Kamar Mandi Dalam', 'Balkon'] }
];

async function main() {
  console.log('Starting seed...');

  // Clear existing data (with error handling for non-existent tables)
  console.log('Clearing existing data...');
  try {
    await prisma.monitoringRecord.deleteMany();
  } catch (e) { console.log('monitoring_records table not found, skipping...'); }
  try {
    await prisma.dailyMonitoring.deleteMany();
  } catch (e) { console.log('daily_monitoring table not found, skipping...'); }
  try {
    await prisma.taskAssignment.deleteMany();
  } catch (e) { console.log('task_assignments table not found, skipping...'); }
  try {
    await prisma.pointLog.deleteMany();
  } catch (e) { console.log('point_logs table not found, skipping...'); }
  try {
    await prisma.task.deleteMany();
  } catch (e) { console.log('tasks table not found, skipping...'); }
  try {
    await prisma.disiplinReport.deleteMany();
  } catch (e) { console.log('disiplin_reports table not found, skipping...'); }
  try {
    await prisma.assetLoan.deleteMany();
  } catch (e) { console.log('asset_loans table not found, skipping...'); }
  try {
    await prisma.asset.deleteMany();
  } catch (e) { console.log('assets table not found, skipping...'); }
  try {
    await prisma.nightPermit.deleteMany();
  } catch (e) { console.log('night_permits table not found, skipping...'); }
  try {
    await prisma.financialLog.deleteMany();
  } catch (e) { console.log('financial_logs table not found, skipping...'); }
  try {
    await prisma.document.deleteMany();
  } catch (e) { console.log('documents table not found, skipping...'); }
  try {
    await prisma.user.deleteMany();
  } catch (e) { console.log('users table not found, skipping...'); }
  try {
    await prisma.room.deleteMany();
  } catch (e) { console.log('rooms table not found, skipping...'); }
  try {
    await prisma.platform.deleteMany();
  } catch (e) { console.log('platforms table not found, skipping...'); }
  try {
    await prisma.division.deleteMany();
  } catch (e) { console.log('divisions table not found, skipping...'); }
  try {
    await prisma.role.deleteMany();
  } catch (e) { console.log('roles table not found, skipping...'); }

  // Seed roles
  console.log('Seeding roles...');
  for (const role of roles) {
    await prisma.role.create({ data: role });
  }

  // Seed divisions - UPDATED
  console.log('Seeding divisions...');
  for (const division of divisions) {
    await prisma.division.create({ 
      data: {
        divisionName: division.divisionName,
        isCyber: division.isCyber,
        description: division.description,
        color: division.color,
        icon: division.icon,
        order: division.order,
        isActive: true
      }
    });
  }

  // Seed platforms - UPDATED
  console.log('Seeding platforms...');
  for (const platform of platforms) {
    await prisma.platform.create({ 
      data: {
        platformName: platform.platformName,
        type: platform.type,
        description: platform.description,
        color: platform.color,
        url: platform.url,
        isActive: true
      }
    });
  }

  // Seed rooms - UPDATED
  console.log('Seeding rooms...');
  for (const room of rooms) {
    await prisma.room.create({ 
      data: {
        roomName: room.roomName,
        capacity: room.capacity,
        status: room.status,
        floor: room.floor,
        facilities: room.facilities
      }
    });
  }

  // Create admin user - UPDATED with new fields
  console.log('Creating admin user...');
  const adminRole = await prisma.role.findUnique({ where: { roleName: 'Admin' } });
  const cyberDivision = await prisma.division.findUnique({ where: { divisionName: 'Cyber' } });
  
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.user.create({
    data: {
      nim: 'ADM001',
      name: 'Administrator',
      email: 'admin@erp.com',
      password: hashedPassword,
      phone: '081234567890',
      roleId: adminRole.id,
      divisionId: cyberDivision.id,
      memberGrade: 'A',
      totalTechnicalPoints: 1000,
      isActive: true,
      joinDate: new Date()
    }
  });

  // Create sample users for each role - UPDATED with new fields
  console.log('Creating sample users...');
  const videoDivision = await prisma.division.findUnique({ where: { divisionName: 'Video' } });
  const designDivision = await prisma.division.findUnique({ where: { divisionName: 'Design' } });
  const youtubePlatform = await prisma.platform.findUnique({ where: { platformName: 'YouTube' } });
  const instagramPlatform = await prisma.platform.findUnique({ where: { platformName: 'Instagram' } });
  const room1 = await prisma.room.findFirst({ where: { roomName: 'Kamar 1' } });

  const sampleUsers = [
    {
      nim: 'KET001',
      name: 'Ketua 1 User',
      email: 'ketua1@erp.com',
      phone: '081111111111',
      password: await bcrypt.hash('ketua123', 10),
      roleName: 'Ketua 1',
      division: videoDivision
    },
    {
      nim: 'KET002',
      name: 'Ketua 2 User',
      email: 'ketua2@erp.com',
      phone: '081222222222',
      password: await bcrypt.hash('ketua123', 10),
      roleName: 'Ketua 2',
      division: cyberDivision
    },
    {
      nim: 'SEK001',
      name: 'Sekretaris User',
      email: 'sekretaris@erp.com',
      phone: '081333333333',
      password: await bcrypt.hash('sekretaris123', 10),
      roleName: 'Sekretaris',
      division: videoDivision
    },
    {
      nim: 'BEN001',
      name: 'Bendahara User',
      email: 'bendahara@erp.com',
      phone: '081444444444',
      password: await bcrypt.hash('bendahara123', 10),
      roleName: 'Bendahara',
      division: designDivision
    },
    {
      nim: 'SDM001',
      name: 'SDM User',
      email: 'sdm@erp.com',
      phone: '081555555555',
      password: await bcrypt.hash('sdm123', 10),
      roleName: 'SDM',
      division: videoDivision
    },
    {
      nim: 'ALT001',
      name: 'Bagian Alat User',
      email: 'alat@erp.com',
      phone: '081666666666',
      password: await bcrypt.hash('alat123', 10),
      roleName: 'Bagian Alat',
      division: designDivision
    },
    {
      nim: 'KAM001',
      name: 'Bagian Keamanan User',
      email: 'keamanan@erp.com',
      phone: '081777777777',
      password: await bcrypt.hash('keamanan123', 10),
      roleName: 'Bagian Keamanan',
      division: videoDivision
    },
    {
      nim: 'KPK001',
      name: 'Kepala Kamar User',
      email: 'kepalakamar@erp.com',
      phone: '081888888888',
      password: await bcrypt.hash('kamar123', 10),
      roleName: 'Kepala Kamar',
      division: designDivision,
      room: room1
    },
    {
      nim: 'ANG001',
      name: 'Anggota Sample',
      email: 'anggota@erp.com',
      phone: '081999999999',
      password: await bcrypt.hash('anggota123', 10),
      roleName: 'Anggota',
      division: videoDivision,
      platform: youtubePlatform,
      room: room1
    }
  ];

  for (const userData of sampleUsers) {
    const role = await prisma.role.findUnique({ where: { roleName: userData.roleName } });
    await prisma.user.create({
      data: {
        nim: userData.nim,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        password: userData.password,
        roleId: role.id,
        divisionId: userData.division.id,
        platformId: userData.platform?.id || null,
        kamarId: userData.room?.id || null,
        memberGrade: 'E',
        totalTechnicalPoints: 0,
        isActive: true,
        joinDate: new Date()
      }
    });
  }

  // Create sample assets - UPDATED with new fields
  console.log('Creating sample assets...');
  const assets = [
    { 
      code: 'AST-00001',
      assetName: 'Kamera Sony A7III', 
      category: 'electronics',
      status: 'available',
      condition: 'good',
      minGradeRequired: 'B', 
      stockTotal: 5, 
      stockAvailable: 5, 
      isForRental: true, 
      rentalPrice: 500000,
      location: 'Gudang Alat Lt.1',
      purchasePrice: 25000000,
      currentValue: 20000000
    },
    { 
      code: 'AST-00002',
      assetName: 'Lensa 50mm f/1.8', 
      category: 'electronics',
      status: 'available',
      condition: 'good',
      minGradeRequired: 'C', 
      stockTotal: 10, 
      stockAvailable: 10, 
      isForRental: false,
      location: 'Gudang Alat Lt.1',
      purchasePrice: 3000000,
      currentValue: 2500000
    },
    { 
      code: 'AST-00003',
      assetName: 'Tripod Video', 
      category: 'equipment',
      status: 'available',
      condition: 'good',
      minGradeRequired: 'D', 
      stockTotal: 15, 
      stockAvailable: 15, 
      isForRental: false,
      location: 'Gudang Alat Lt.1'
    },
    { 
      code: 'AST-00004',
      assetName: 'Mic Shotgun', 
      category: 'electronics',
      status: 'available',
      condition: 'good',
      minGradeRequired: 'C', 
      stockTotal: 8, 
      stockAvailable: 8, 
      isForRental: true, 
      rentalPrice: 100000,
      location: 'Gudang Alat Lt.1',
      purchasePrice: 2000000,
      currentValue: 1500000
    },
    { 
      code: 'AST-00005',
      assetName: 'Lighting Kit', 
      category: 'equipment',
      status: 'available',
      condition: 'good',
      minGradeRequired: 'E', 
      stockTotal: 20, 
      stockAvailable: 20, 
      isForRental: false,
      location: 'Gudang Alat Lt.1'
    }
  ];

  for (const asset of assets) {
    await prisma.asset.create({
      data: {
        code: asset.code,
        assetName: asset.assetName,
        category: asset.category,
        status: asset.status,
        condition: asset.condition,
        minGradeRequired: asset.minGradeRequired,
        stockTotal: asset.stockTotal,
        stockAvailable: asset.stockAvailable,
        isForRental: asset.isForRental,
        rentalPrice: asset.rentalPrice || null,
        location: asset.location,
        purchasePrice: asset.purchasePrice || null,
        currentValue: asset.currentValue || null
      }
    });
  }

  // Create sample tasks - UPDATED with new fields
  console.log('Creating sample tasks...');
  const anggotaUser = await prisma.user.findUnique({ where: { nim: 'ANG001' } });
  const ketua1User = await prisma.user.findUnique({ where: { nim: 'KET001' } });

  const task1 = await prisma.task.create({
    data: {
      title: 'Video Promosi Kegiatan',
      description: 'Membuat video promosi untuk kegiatan bulan ini',
      type: 'regular',
      priority: 'high',
      divisionId: videoDivision.id,
      platformId: youtubePlatform.id,
      status: 'pending',
      pointsEarned: 50,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    }
  });

  // Create task assignment
  await prisma.taskAssignment.create({
    data: {
      taskId: task1.id,
      userId: anggotaUser.id
    }
  });

  const task2 = await prisma.task.create({
    data: {
      title: 'Desain Poster Event',
      description: 'Membuat desain poster untuk event upcoming',
      type: 'event',
      priority: 'urgent',
      divisionId: designDivision.id,
      platformId: instagramPlatform.id,
      status: 'in_progress',
      pointsEarned: 30,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days from now
    }
  });

  // Create task assignment
  await prisma.taskAssignment.create({
    data: {
      taskId: task2.id,
      userId: anggotaUser.id
    }
  });

  // Create sample point logs - UPDATED with new fields
  console.log('Creating sample point logs...');
  await prisma.pointLog.create({
    data: {
      userId: anggotaUser.id,
      amount: 50,
      reason: 'Completed video task',
      type: 'earned',
      source: 'task',
      referenceId: task1.id
    }
  });

  // Create sample financial logs - UPDATED with new fields
  console.log('Creating sample financial logs...');
  const bendaharaUser = await prisma.user.findUnique({ where: { nim: 'BEN001' } });
  
  await prisma.financialLog.create({
    data: {
      category: 'kas_bulanan',
      type: 'income',
      amount: 50000,
      description: 'Kas bulanan dari anggota',
      date: new Date(),
      bendaharaId: bendaharaUser.id,
      status: 'approved'
    }
  });

  await prisma.financialLog.create({
    data: {
      category: 'operasional',
      type: 'expense',
      amount: 25000,
      description: 'Pembelian ATK untuk sekretariat',
      date: new Date(),
      bendaharaId: bendaharaUser.id,
      status: 'approved'
    }
  });

  // Create sample documents - UPDATED with new fields
  console.log('Creating sample documents...');
  const sekretarisUser = await prisma.user.findUnique({ where: { nim: 'SEK001' } });
  
  await prisma.document.create({
    data: {
      docNumber: 'DOC-2026-001',
      title: 'Proposal Kegiatan Bulanan',
      description: 'Proposal kegiatan untuk bulan ini',
      type: 'proposal',
      status: 'approved',
      fileUrl: '/uploads/documents/proposal-2026-001.pdf',
      fileType: 'application/pdf',
      fileSize: 1024000,
      version: 1,
      createdBy: sekretarisUser.id
    }
  });

  await prisma.document.create({
    data: {
      docNumber: 'DOC-2026-002',
      title: 'Surat Pemberitahuan',
      description: 'Surat pemberitahuan kegiatan',
      type: 'surat',
      status: 'approved',
      fileUrl: '/uploads/documents/surat-2026-002.pdf',
      fileType: 'application/pdf',
      fileSize: 512000,
      version: 1,
      createdBy: sekretarisUser.id
    }
  });

  // Create sample night permits - UPDATED with new fields
  console.log('Creating sample night permits...');
  await prisma.nightPermit.create({
    data: {
      userId: anggotaUser.id,
      reason: 'Mengerjakan tugas video di luar',
      destination: 'Kantor Video Production',
      startTime: new Date(Date.now() + 12 * 60 * 60 * 1000), // Tomorrow evening
      endTime: new Date(Date.now() + 18 * 60 * 60 * 1000), // Tomorrow night
      permitType: 'night_permit',
      status: 'pending',
      emergencyContact: '081999999998'
    }
  });

  // Create sample asset loan - UPDATED with new fields
  console.log('Creating sample asset loan...');
  const kameraAsset = await prisma.asset.findUnique({ where: { code: 'AST-00001' } });
  
  await prisma.assetLoan.create({
    data: {
      assetId: kameraAsset.id,
      userId: anggotaUser.id,
      loanDate: new Date(),
      returnDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
      status: 'pending',
      quantity: 1,
      purpose: 'Untuk shooting video promosi'
    }
  });

  // Create sample daily monitoring - NEW STRUCTURE
  console.log('Creating sample daily monitoring...');
  const kepalaKamarUser = await prisma.user.findUnique({ where: { nim: 'KPK001' } });
  
  const monitoring = await prisma.dailyMonitoring.create({
    data: {
      date: new Date(),
      time: 'morning',
      roomId: room1.id,
      recordedBy: kepalaKamarUser.id,
      notes: 'Monitoring pagi'
    }
  });

  // Create monitoring records
  await prisma.monitoringRecord.create({
    data: {
      monitoringId: monitoring.id,
      userId: anggotaUser.id,
      status: 'present'
    }
  });

  // Create sample disiplin report - UPDATED with new fields
  console.log('Creating sample disiplin report...');
  await prisma.disiplinReport.create({
    data: {
      userId: anggotaUser.id,
      reporterId: kepalaKamarUser.id,
      violationType: 'late',
      description: 'Terlambat datang ke monitoring pagi',
      spIssued: 0,
      status: 'active',
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    }
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
