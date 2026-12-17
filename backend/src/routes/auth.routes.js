const express = require('express');
const {
  cadastrar,
  login,
  eu,
  esqueciSenha,
  redefinirSenha,
} = require('../controllers/auth.controller');
const autenticar = require('../middlewares/autenticar');

const router = express.Router();

router.post('/cadastro', cadastrar);
router.post('/login', login);
router.get('/eu', autenticar, eu);
router.post('/esqueci-senha', esqueciSenha);
router.post('/redefinir-senha', redefinirSenha);

module.exports = router;