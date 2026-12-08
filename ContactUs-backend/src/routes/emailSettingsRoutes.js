const express = require('express');
const {
  getSenderSettings,
  updateSenderSettings,
  listReceivers,
  addReceiver,
  updateReceiver,
  deleteReceiver,
} = require('../controllers/emailSettingsController');
const { validateObjectIdParam } = require('../middleware/validators');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Every route here manages how/who gets notified of new contact
// submissions — admin only.
router.get('/sender', protect, getSenderSettings);
router.patch('/sender', protect, updateSenderSettings);

router.get('/receivers', protect, listReceivers);
router.post('/receivers', protect, addReceiver);
router.patch('/receivers/:id', protect, validateObjectIdParam, updateReceiver);
router.delete('/receivers/:id', protect, validateObjectIdParam, deleteReceiver);

module.exports = router;
