const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const issueController = require('../controllers/issueController');
const adminController = require('../controllers/adminController');
const municipalController = require('../controllers/municipalController');
const { auth, authorize } = require('../middleware/auth');
const upload = require('../config/multer');

// Auth Routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// Issue Routes (Citizen & All)
router.post('/issues/report', auth, upload.single('image'), issueController.reportIssue);
router.get('/issues/my', auth, issueController.getMyIssues);
router.get('/issues/all', auth, issueController.getAllIssues);

// Admin Routes
router.patch('/admin/issues/:issueId/verify', auth, authorize(['ADMIN']), adminController.verifyIssue);
router.patch('/admin/issues/:issueId/forward', auth, authorize(['ADMIN']), adminController.forwardIssue);
router.get('/admin/analytics', auth, authorize(['ADMIN']), adminController.getAnalytics);
router.get('/admin/users', auth, authorize(['ADMIN']), adminController.getUsers);
router.patch('/admin/users/:id/block', auth, authorize(['ADMIN']), adminController.toggleBlockUser);

// Municipal Routes
router.patch('/municipal/issues/:issueId/status', auth, authorize(['MUNICIPAL', 'DEPT_HEAD']), municipalController.updateStatus);
router.get('/municipal/issues', auth, authorize(['MUNICIPAL', 'DEPT_HEAD']), municipalController.getDepartmentIssues);

module.exports = router;
