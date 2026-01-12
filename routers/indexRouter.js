const { Router } = require('express');
const router = Router();
const folderController = require('../controllers/folderController');
const { isAuth } = require('../middleware/authMiddleware');

router.get('/', isAuth, folderController.getDashboard);

module.exports = router;