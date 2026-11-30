const express = require('express');
const { protect } = require('../middleware/auth');
const authRoutes = require('./authRoutes');
const createResourceRoutes = require('./resourceRoutes');
const { getDashboard } = require('../controllers/dashboardController');
const categoryController = require('../controllers/categoryController');
const projectController = require('../controllers/projectController');
const serviceController = require('../controllers/serviceController');
const mediaController = require('../controllers/mediaController');
const { upload } = require('../middleware/upload');
const {
  team, listEmails, updateEmail, getSettings, updateSettings,
} = require('../controllers/crudController');

const router = express.Router();

router.use('/auth', authRoutes);
router.use(protect);
router.get('/dashboard', getDashboard);

router.get('/projects', projectController.list);
router.post('/projects', upload.single('image'), projectController.create);
router.get('/projects/:id', projectController.get);
router.patch('/projects/:id', upload.single('image'), projectController.update);
router.delete('/projects/:id', projectController.remove);

router.get('/categories', categoryController.list);
router.post('/categories', categoryController.create);
router.get('/categories/:id', categoryController.get);
router.patch('/categories/:id', categoryController.update);
router.delete('/categories/:id', categoryController.remove);

router.get('/services', serviceController.list);
router.post('/services', serviceController.create);
router.get('/services/:id', serviceController.get);
router.patch('/services/:id', serviceController.update);
router.delete('/services/:id', serviceController.remove);

router.use('/team', createResourceRoutes(team));

router.get('/media', mediaController.list);
router.post('/media', upload.single('file'), mediaController.upload);
router.get('/media/:id', mediaController.get);
router.patch('/media/:id', mediaController.update);
router.delete('/media/:id', mediaController.remove);

router.get('/emails', listEmails);
router.patch('/emails/:id', updateEmail);
router.get('/settings', getSettings);
router.patch('/settings', updateSettings);

module.exports = router;
