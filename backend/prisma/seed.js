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

// Division seed data
const divisions = [
  { divisionName: 'Cyber', isCyber: true },
  { divisionName: 'Video', isCyber: false },
  { divisionName: 'Design', isCyber: false },
  { divisionName: 'Photography', isCyber: false },
  { divisionName: 'Audio', isCyber: false }
];

// Platform seed data
const platforms = [
  { platformName: 'YouTube' },
  { platformName: 'Instagram' },
  { platformName: 'TikTok' },
  { platformName: 'Website' }
];

// Room seed data
const rooms = [
  { roomName: 'Kamar 1' },
  { roomName: 'Kamar 2' },
  { roomName: 'Kamar 3' },
  { roomName: 'Kamar 4' },
  { roomName: 'Kamar 5' }
];

async function main() {
  console.log('Starting seed...');

  // Clear existing data
  console.log('Clearing existing data...');
  await prisma.pointLog.deleteMany();
  await prisma.task.deleteMany();
  await prisma.dailyMonitoring.deleteMany();
  await prisma.disiplinReport.deleteMany();
  await prisma.assetLoan.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.nightPermit.deleteMany();
  await prisma.financialLog.deleteMany();
  await prisma.document.deleteMany();
  await prisma.user.deleteMany();
  await prisma.room.deleteMany();
  await prisma.platform.deleteMany();
  await prisma.division.deleteMany();
  await prisma.role.deleteMany();

  // Seed roles
  console.log('Seeding roles...');
  for (const role of roles) {
    await prisma.role.create({ data: role });
  }

  // Seed divisions
  console.log('Seeding divisions...');
  for (const division of divisions) {
    await prisma.division.create({ data: division });
  }

  // Seed platforms
  console.log('Seeding platforms...');
  for (const platform of platforms) {
    await prisma.platform.create({ data: platform });
  }

  // Seed rooms
  console.log('Seeding rooms...');
  for (const room of rooms) {
    await prisma.room.create({ data: room });
  }

  // Create admin user
  console.log('Creating admin user...');
  const adminRole = await prisma.role.findUnique({ where: { roleName: 'Admin' } });
  const cyberDivision = await prisma.division.findUnique({ where: { divisionName: 'Cyber' } });
  
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.user.create({
    data: {
      name: 'Administrator',
      email: 'admin@erp.com',
      password: hashedPassword,
      roleId: adminRole.id,
      divisionId: cyberDivision.id,
      memberGrade: 'A',
      totalTechnicalPoints: 1000,
      isActive: true
    }
  });

  // Create sample users for each role
  console.log('Creating sample users...');
  const videoDivision = await prisma.division.findUnique({ where: { divisionName: 'Video' } });
  const designDivision = await prisma.division.findUnique({ where: { divisionName: 'Design' } });
  const youtubePlatform = await prisma.platform.findUnique({ where: { platformName: 'YouTube' } });
  const instagramPlatform = await prisma.platform.findUnique({ where: { platformName: 'Instagram' } });
  const room1 = await prisma.room.findFirst({ where: { roomName: 'Kamar 1' } });

  const sampleUsers = [
    {
      name: 'Ketua 1 User',
      email: 'ketua1@erp.com',
      password: await bcrypt.hash('ketua123', 10),
      roleName: 'Ketua 1',
      division: videoDivision
    },
    {
      name: 'Ketua 2 User',
      email: 'ketua2@erp.com',
      password: await bcrypt.hash('ketua123', 10),
      roleName: 'Ketua 2',
      division: cyberDivision
    },
    {
      name: 'Sekretaris User',
      email: 'sekretaris@erp.com',
      password: await bcrypt.hash('sekretaris123', 10),
      roleName: 'Sekretaris',
      division: videoDivision
    },
    {
      name: 'Bendahara User',
      email: 'bendahara@erp.com',
      password: await bcrypt.hash('bendahara123', 10),
      roleName: 'Bendahara',
      division: designDivision
    },
    {
      name: 'SDM User',
      email: 'sdm@erp.com',
      password: await bcrypt.hash('sdm123', 10),
      roleName: 'SDM',
      division: videoDivision
    },
    {
      name: 'Bagian Alat User',
      email: 'alat@erp.com',
      password: await bcrypt.hash('alat123', 10),
      roleName: 'Bagian Alat',
      division: designDivision
    },
    {
      name: 'Bagian Keamanan User',
      email: 'keamanan@erp.com',
      password: await bcrypt.hash('keamanan123', 10),
      roleName: 'Bagian Keamanan',
      division: videoDivision
    },
    {
      name: 'Kepala Kamar User',
      email: 'kepalakamar@erp.com',
      password: await bcrypt.hash('kamar123', 10),
      roleName: 'Kepala Kamar',
      division: designDivision,
      room: room1
    },
    {
      name: 'Anggota Sample',
      email: 'anggota@erp.com',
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
        name: userData.name,
        email: userData.email,
        password: userData.password,
        roleId: role.id,
        divisionId: userData.division.id,
        platformId: userData.platform?.id || null,
        kamarId: userData.room?.id || null,
        memberGrade: 'E',
        totalTechnicalPoints: 0,
        isActive: true
      }
    });
  }

  // Create sample assets
  console.log('Creating sample assets...');
  const assets = [
    { assetName: 'Kamera Sony A7III', minGradeRequired: 'B', stockTotal: 5, stockAvailable: 5, isForRental: true, rentalPrice: 500000 },
    { assetName: 'Lensa 50mm f/1.8', minGradeRequired: 'C', stockTotal: 10, stockAvailable: 10, isForRental: false },
    { assetName: 'Tripod Video', minGradeRequired: 'D', stockTotal: 15, stockAvailable: 15, isForRental: false },
    { assetName: 'Mic Shotgun', minGradeRequired: 'C', stockTotal: 8, stockAvailable: 8, isForRental: true, rentalPrice: 100000 },
    { assetName: 'Lighting Kit', minGradeRequired: 'E', stockTotal: 20, stockAvailable: 20, isForRental: false }
  ];

  for (const asset of assets) {
    await prisma.asset.create({ data: asset });
  }

  console.log('Seed completed successfully!');
  console.log('\nDefault credentials:');
  console.log('Admin: admin@erp.com / admin123');
  console.log('Ketua 1: ketua1@erp.com / ketua123');
  console.log('Ketua 2: ketua2@erp.com / ketua123');
  console.log('SDM: sdm@erp.com / sdm123');
  console.log('Bendahara: bendahara@erp.com / bendahara123');
  console.log('Anggota: anggota@erp.com / anggota123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
