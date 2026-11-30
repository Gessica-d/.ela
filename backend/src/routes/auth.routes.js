const express = require('express');
const { cadastrar, login, eu } = require('../controllers/auth.controller');
const autenticar = require('../middlewares/autenticar');

const router = express.Router();

router.post('/cadastro', cadastrar);
router.post('/login', login);
router.get('/eu', autenticar, eu);

module.exports = router;