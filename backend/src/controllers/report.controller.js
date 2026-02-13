const reportService = require('../services/report.service');
const response = require('../utils/response');

const exportSDMPDF = async (req, res) => {
  try {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rekap-anggota.pdf"');
    await reportService.generateSDMReportPDF(res, req.query);
  } catch (error) {
    return response.error(res, error.message);
  }
};

const exportSDMExcel = async (req, res) => {
  try {
    await reportService.generateSDMReportExcel(res);
  } catch (error) {
    return response.error(res, error.message);
  }
};

const exportFinancialPDF = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return response.error(res, 'startDate and endDate are required');
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="laporan-keuangan.pdf"');
    await reportService.generateFinancialReportPDF(res, startDate, endDate);
  } catch (error) {
    return response.error(res, error.message);
  }
};

const exportFinancialExcel = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return response.error(res, 'startDate and endDate are required');
    }
    await reportService.generateFinancialReportExcel(res, startDate, endDate);
  } catch (error) {
    return response.error(res, error.message);
  }
};

const exportTaskExcel = async (req, res) => {
  try {
    await reportService.generateTaskReportExcel(res, req.query);
  } catch (error) {
    return response.error(res, error.message);
  }
};

module.exports = {
  exportSDMPDF,
  exportSDMExcel,
  exportFinancialPDF,
  exportFinancialExcel,
  exportTaskExcel
};
