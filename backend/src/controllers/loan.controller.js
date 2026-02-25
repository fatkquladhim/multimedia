const loanService = require('../services/loan.service');
const response = require('../utils/response');
const { parseId, parsePagination } = require('../utils/validation');

const getMyLoans = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query.page, req.query.limit || 20);
    const { loans, total } = await loanService.getUserLoans(req.user.id, page, limit);
    return response.paginated(res, loans, page, limit, total, 'Your loans retrieved');
  } catch (error) { next(error); }
};

const getLoans = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query.page, req.query.limit || 20);
    const { loans, total } = await loanService.getLoans(page, limit, req.query, req.user);
    return response.paginated(res, loans, page, limit, total, 'Loans retrieved');
  } catch (error) { next(error); }
};

const requestLoan = async (req, res, next) => {
  try {
    const { assetId, loanDate, returnDate, note } = req.body;
    if (!assetId || !loanDate) {
      return response.error(res, 'assetId and loanDate are required', 400);
    }
    
    const loanData = {
      assetId: parseId(assetId),
      loanDate,
      returnDate,
      note
    };
    
    const loan = await loanService.requestLoan(req.user.id, loanData);
    return response.success(res, loan, 'Loan requested', 201);
  } catch (error) { next(error); }
};

const approveLoan = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const loan = await loanService.approveLoan(id, req.user.id);
    return response.success(res, loan, 'Loan approved');
  } catch (error) { next(error); }
};

const rejectLoan = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const { note } = req.body;
    const loan = await loanService.rejectLoan(id, note);
    return response.success(res, loan, 'Loan rejected');
  } catch (error) { next(error); }
};

const returnAsset = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const loan = await loanService.returnAsset(id);
    return response.success(res, loan, 'Asset returned');
  } catch (error) { next(error); }
};

const securityApproval = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const loan = await loanService.securityApproval(id);
    return response.success(res, loan, 'Security approval granted');
  } catch (error) { next(error); }
};

module.exports = { getMyLoans, getLoans, requestLoan, approveLoan, rejectLoan, returnAsset, securityApproval };
