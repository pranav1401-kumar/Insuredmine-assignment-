const router = require('express').Router();
const upload = require('../middlewares/upload');
const uploadController = require('../controllers/uploadController');
const policyController = require('../controllers/policyController');
const messageController = require('../controllers/messageController');

router.post('/upload', upload, uploadController.upload);
router.get('/policies/search', policyController.search);
router.get('/policies/aggregate', policyController.aggregateByUser);
router.post('/messages', messageController.schedule);

module.exports = router;
