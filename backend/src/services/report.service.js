const { PrismaClient } = require('@prisma/client');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const prisma = new PrismaClient();

// Helper to format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR'
  }).format(amount);
};

// Helper to format date
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Generate SDM Report - Member Grade & SP Status
const generateSDMReportPDF = async (res, filters = {}) => {
  const users = await prisma.user.findMany({
    where: { isActive: true },
    include: {
      role: { select: { roleName: true } },
      division: { select: { divisionName: true } },
      room: { select: { roomName: true } }
    },
    orderBy: { memberGrade: 'asc' }
  });

  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);

  // Header
  doc.fontSize(20).text('Laporan Rekap Anggota', { align: 'center' });
  doc.fontSize(12).text(`Tanggal: ${formatDate(new Date())}`, { align: 'center' });
  doc.moveDown(2);

  // Table Header
  const tableTop = doc.y;
  const colWidths = [30, 120, 80, 60, 50, 50, 80];
  const headers = ['No', 'Nama', 'Divisi', 'Grade', 'SP', 'Poin', 'Kamar'];

  doc.fontSize(10);
  headers.forEach((header, i) => {
    const x = 50 + colWidths.slice(0, i).reduce((a, b) => a + b, 0);
    doc.text(header, x, tableTop, { width: colWidths[i], bold: true });
  });

  // Draw line
  doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

  // Table Rows
  let y = tableTop + 25;
  users.forEach((user, index) => {
    if (y > 700) {
      doc.addPage();
      y = 50;
    }

    const row = [
      (index + 1).toString(),
      user.name,
      user.division?.divisionName || '-',
      user.memberGrade,
      user.spStatus.toString(),
      user.totalTechnicalPoints.toString(),
      user.room?.roomName || '-'
    ];

    row.forEach((cell, i) => {
      const x = 50 + colWidths.slice(0, i).reduce((a, b) => a + b, 0);
      doc.text(cell, x, y, { width: colWidths[i] });
    });

    y += 20;
  });

  doc.end();
};

// Generate Financial Report
const generateFinancialReportPDF = async (res, startDate, endDate) => {
  const logs = await prisma.financialLog.findMany({
    where: {
      createdAt: {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    },
    include: {
      bendahara: { select: { name: true } }
    },
    orderBy: { createdAt: 'asc' }
  });

  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);

  // Header
  doc.fontSize(20).text('Laporan Keuangan', { align: 'center' });
  doc.fontSize(12).text(`Periode: ${formatDate(startDate)} - ${formatDate(endDate)}`, { align: 'center' });
  doc.moveDown(2);

  // Summary
  const totalIncome = logs.filter(l => l.type === 'income').reduce((sum, l) => sum + l.amount, 0);
  const totalExpense = logs.filter(l => l.type === 'expense').reduce((sum, l) => sum + l.amount, 0);
  const balance = totalIncome - totalExpense;

  doc.fontSize(12);
  doc.text(`Total Pemasukan: ${formatCurrency(totalIncome)}`);
  doc.text(`Total Pengeluaran: ${formatCurrency(totalExpense)}`);
  doc.text(`Saldo: ${formatCurrency(balance)}`, { bold: true });
  doc.moveDown(2);

  // Table
  const tableTop = doc.y;
  const colWidths = [30, 80, 70, 100, 150, 70];
  const headers = ['No', 'Tanggal', 'Tipe', 'Kategori', 'Deskripsi', 'Jumlah'];

  doc.fontSize(10);
  headers.forEach((header, i) => {
    const x = 50 + colWidths.slice(0, i).reduce((a, b) => a + b, 0);
    doc.text(header, x, tableTop, { width: colWidths[i], bold: true });
  });

  doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

  let y = tableTop + 25;
  logs.forEach((log, index) => {
    if (y > 700) {
      doc.addPage();
      y = 50;
    }

    const row = [
      (index + 1).toString(),
      formatDate(log.createdAt),
      log.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      log.category,
      log.description?.substring(0, 30) || '-',
      formatCurrency(log.amount)
    ];

    row.forEach((cell, i) => {
      const x = 50 + colWidths.slice(0, i).reduce((a, b) => a + b, 0);
      doc.text(cell, x, y, { width: colWidths[i] });
    });

    y += 20;
  });

  doc.end();
};

// Generate Excel Report for SDM
const generateSDMReportExcel = async (res) => {
  const users = await prisma.user.findMany({
    where: { isActive: true },
    include: {
      role: { select: { roleName: true } },
      division: { select: { divisionName: true } },
      platform: { select: { platformName: true } },
      room: { select: { roomName: true } }
    },
    orderBy: { memberGrade: 'asc' }
  });

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Rekap Anggota');

  // Header
  worksheet.columns = [
    { header: 'No', key: 'no', width: 5 },
    { header: 'Nama', key: 'name', width: 25 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Role', key: 'role', width: 15 },
    { header: 'Divisi', key: 'division', width: 15 },
    { header: 'Platform', key: 'platform', width: 15 },
    { header: 'Grade', key: 'grade', width: 8 },
    { header: 'SP Status', key: 'sp', width: 10 },
    { header: 'Total Poin', key: 'points', width: 12 },
    { header: 'Kamar', key: 'room', width: 12 }
  ];

  // Style header
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  // Add data
  users.forEach((user, index) => {
    worksheet.addRow({
      no: index + 1,
      name: user.name,
      email: user.email,
      role: user.role?.roleName,
      division: user.division?.divisionName || '-',
      platform: user.platform?.platformName || '-',
      grade: user.memberGrade,
      sp: user.spStatus,
      points: user.totalTechnicalPoints,
      room: user.room?.roomName || '-'
    });
  });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="rekap-anggota.xlsx"');

  await workbook.xlsx.write(res);
  res.end();
};

// Generate Excel Report for Financial
const generateFinancialReportExcel = async (res, startDate, endDate) => {
  const logs = await prisma.financialLog.findMany({
    where: {
      createdAt: {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    },
    include: {
      bendahara: { select: { name: true } }
    },
    orderBy: { createdAt: 'asc' }
  });

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Laporan Keuangan');

  // Header
  worksheet.columns = [
    { header: 'No', key: 'no', width: 5 },
    { header: 'Tanggal', key: 'date', width: 15 },
    { header: 'Tipe', key: 'type', width: 12 },
    { header: 'Kategori', key: 'category', width: 15 },
    { header: 'Deskripsi', key: 'description', width: 40 },
    { header: 'Jumlah', key: 'amount', width: 18 },
    { header: 'Bendahara', key: 'bendahara', width: 20 }
  ];

  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  logs.forEach((log, index) => {
    worksheet.addRow({
      no: index + 1,
      date: formatDate(log.createdAt),
      type: log.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      category: log.category,
      description: log.description || '-',
      amount: log.amount,
      bendahara: log.bendahara?.name || '-'
    });
  });

  // Summary row
  const totalIncome = logs.filter(l => l.type === 'income').reduce((sum, l) => sum + l.amount, 0);
  const totalExpense = logs.filter(l => l.type === 'expense').reduce((sum, l) => sum + l.amount, 0);

  worksheet.addRow({});
  worksheet.addRow({ no: '', date: '', type: '', category: 'TOTAL PEMASUKAN:', description: '', amount: totalIncome });
  worksheet.addRow({ no: '', date: '', type: '', category: 'TOTAL PENGELUARAN:', description: '', amount: totalExpense });
  worksheet.addRow({ no: '', date: '', type: '', category: 'SALDO:', description: '', amount: totalIncome - totalExpense });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="laporan-keuangan.xlsx"');

  await workbook.xlsx.write(res);
  res.end();
};

// Generate Task Report Excel
const generateTaskReportExcel = async (res, filters = {}) => {
  const where = {};
  if (filters.divisionId) where.user = { divisionId: parseInt(filters.divisionId) };
  if (filters.status) where.status = filters.status;
  if (filters.startDate && filters.endDate) {
    where.createdAt = {
      gte: new Date(filters.startDate),
      lte: new Date(filters.endDate)
    };
  }

  const tasks = await prisma.task.findMany({
    where,
    include: {
      user: {
        select: { name: true, division: { select: { divisionName: true } } }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Laporan Tugas');

  worksheet.columns = [
    { header: 'No', key: 'no', width: 5 },
    { header: 'Tanggal', key: 'date', width: 15 },
    { header: 'Judul', key: 'title', width: 30 },
    { header: 'Pengerja', key: 'user', width: 20 },
    { header: 'Divisi', key: 'division', width: 15 },
    { header: 'Status', key: 'status', width: 18 },
    { header: 'Poin', key: 'points', width: 10 }
  ];

  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  tasks.forEach((task, index) => {
    worksheet.addRow({
      no: index + 1,
      date: formatDate(task.createdAt),
      title: task.title,
      user: task.user?.name || '-',
      division: task.user?.division?.divisionName || '-',
      status: task.status,
      points: task.pointsEarned || 0
    });
  });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="laporan-tugas.xlsx"');

  await workbook.xlsx.write(res);
  res.end();
};

module.exports = {
  generateSDMReportPDF,
  generateFinancialReportPDF,
  generateSDMReportExcel,
  generateFinancialReportExcel,
  generateTaskReportExcel
};
