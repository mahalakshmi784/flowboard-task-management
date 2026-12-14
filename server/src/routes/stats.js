const router = require('express').Router();
router.get('/', require('../controllers/statsController').getStats);
module.exports = router;