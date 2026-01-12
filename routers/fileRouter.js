const { Router } = require('express');
const router = Router();
const fileController = require('../controllers/fileController');
const { isAuth } = require('../middleware/authMiddleware');

router.post('/upload', isAuth, fileController.uploadMiddleware, fileController.uploadFile);
router.get('/:id', isAuth, fileController.getFileDetails);
router.get('/:id/download', isAuth, fileController.downloadFile);

module.exports = router;
