const express = require('express');
const { buscar, detalhar } = require('../controllers/produtos.controller');

const router = express.Router();

// A rota "/busca" precisa vir ANTES de "/:codigo",
// senao o servidor entenderia a palavra "busca" como um codigo de barras
router.get('/busca', buscar);
router.get('/:codigo', detalhar);

module.exports = router;