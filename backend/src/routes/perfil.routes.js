const express = require('express');
const { opcoes, obter, salvar } = require('../controllers/perfil.controller');
const autenticar = require('../middlewares/autenticar');

const router = express.Router();

// Todas as rotas do perfil exigem login
router.use(autenticar);

router.get('/opcoes', opcoes);
router.get('/', obter);
router.put('/', salvar);

module.exports = router;