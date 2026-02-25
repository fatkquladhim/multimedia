const documentService = require('../services/document.service');
const response = require('../utils/response');
const { parseId, parsePagination } = require('../utils/validation');

const getDocuments = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query.page, req.query.limit || 20);
    const { documents, total } = await documentService.getDocuments(page, limit, req.query);
    return response.paginated(res, documents, page, limit, total, 'Documents retrieved');
  } catch (error) { next(error); }
};

const getDocumentById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const doc = await documentService.getDocumentById(id);
    return response.success(res, doc, 'Document retrieved');
  } catch (error) { next(error); }
};

const createDocument = async (req, res, next) => {
  try {
    const { docNumber, title, type, fileUrl } = req.body;
    if (!title || !type || !fileUrl) {
      return response.error(res, 'title, type, and fileUrl are required', 400);
    }
    const doc = await documentService.createDocument(req.user.id, req.body);
    return response.success(res, doc, 'Document created', 201);
  } catch (error) { next(error); }
};

const deleteDocument = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    await documentService.deleteDocument(id);
    return response.success(res, null, 'Document deleted');
  } catch (error) { next(error); }
};

const getNextDocNumber = async (req, res, next) => {
  try {
    const { type } = req.query;
    if (!type) return response.error(res, 'type is required', 400);
    const docNumber = await documentService.getNextDocNumber(type);
    return response.success(res, { docNumber }, 'Next document number');
  } catch (error) { next(error); }
};

module.exports = { getDocuments, getDocumentById, createDocument, deleteDocument, getNextDocNumber };
