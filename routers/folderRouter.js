const { Router } = require('express');
const router = Router();
const folderController = require('../controllers/folderController');
const { isAuth } = require('../middleware/authMiddleware');

router.post('/create', isAuth, folderController.createFolder);
router.post('/update', isAuth, folderController.updateFolder);
router.post('/delete', isAuth, folderController.deleteFolder);

module.exports = router;
