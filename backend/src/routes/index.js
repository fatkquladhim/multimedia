const express = require('express');
const router = express.Router();

// Import routes
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const divisionRoutes = require('./division.routes');
const platformRoutes = require('./platform.routes');
const roomRoutes = require('./room.routes');
const taskRoutes = require('./task.routes');
const pointRoutes = require('./point.routes');
const monitoringRoutes = require('./monitoring.routes');
const disiplinRoutes = require('./disiplin.routes');
const assetRoutes = require('./asset.routes');
const loanRoutes = require('./loan.routes');
const financialRoutes = require('./financial.routes');
const documentRoutes = require('./document.routes');
const permitRoutes = require('./permit.routes');
const reportRoutes = require('./report.routes');
const dashboardRoutes = require('./dashboard.routes');

// Register routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/divisions', divisionRoutes);
router.use('/platforms', platformRoutes);
router.use('/rooms', roomRoutes);
router.use('/tasks', taskRoutes);
router.use('/points', pointRoutes);
router.use('/monitoring', monitoringRoutes);
router.use('/disiplin', disiplinRoutes);
router.use('/assets', assetRoutes);
router.use('/loans', loanRoutes);
router.use('/financials', financialRoutes);
router.use('/documents', documentRoutes);
router.use('/permits', permitRoutes);
router.use('/reports', reportRoutes);
router.use('/dashboard', dashboardRoutes);

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Multimedia & Organization ERP API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      divisions: '/api/divisions',
      platforms: '/api/platforms',
      tasks: '/api/tasks',
      points: '/api/points',
      rooms: '/api/rooms',
      monitoring: '/api/monitoring',
      disiplin: '/api/disiplin',
      assets: '/api/assets',
      loans: '/api/loans',
      financials: '/api/financials',
      documents: '/api/documents',
      permits: '/api/permits',
      reports: '/api/reports',
      dashboard: '/api/dashboard'
    }
  });
});

module.exports = router;
