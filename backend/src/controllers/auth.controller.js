const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuario.model');

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, papel: usuario.papel },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRA || '7d' }
  );
}

// Dados que podem ir para o app (nunca o hash da senha)
function dadosPublicos(usuario) {
  return { id: usuario.id, nome: usuario.nome, email: usuario.email, papel: usuario.papel };
}

function erro(res, status, codigo, mensagem) {
  return res.status(status).json({ erro: codigo, mensagem });
}

// POST /auth/cadastro
async function cadastrar(req, res) {
  try {
    const corpo = req.body || {};
    const nome = String(corpo.nome || '').trim();
    const email = String(corpo.email || '').trim().toLowerCase();
    const senha = String(corpo.senha || '');

    if (nome.length < 2 || nome.length > 100) {
      return erro(res, 400, 'NOME_INVALIDO', 'Informe um nome com 2 a 100 caracteres.');
    }
    if (!REGEX_EMAIL.test(email) || email.length > 150) {
      return erro(res, 400, 'EMAIL_INVALIDO', 'Informe um e-mail válido.');
    }
    if (senha.length < 8 || senha.length > 72) {
      return erro(res, 400, 'SENHA_INVALIDA', 'A senha deve ter de 8 a 72 caracteres.');
    }

    if (await Usuario.buscarPorEmail(email)) {
      return erro(res, 409, 'EMAIL_EM_USO', 'Este e-mail já está cadastrado.');
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const id = await Usuario.criar({ nome, email, senhaHash });
    const usuario = await Usuario.buscarPorId(id);

    return res.status(201).json({ usuario: dadosPublicos(usuario), token: gerarToken(usuario) });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return erro(res, 409, 'EMAIL_EM_USO', 'Este e-mail já está cadastrado.');
    }
    console.error(e);
    return erro(res, 500, 'ERRO_INTERNO', 'Erro inesperado no servidor.');
  }
}

// POST /auth/login
async function login(req, res) {
  try {
    const corpo = req.body || {};
    const email = String(corpo.email || '').trim().toLowerCase();
    const senha = String(corpo.senha || '');

    if (!email || !senha) {
      return erro(res, 400, 'DADOS_INCOMPLETOS', 'Informe e-mail e senha.');
    }

    const usuario = await Usuario.buscarPorEmail(email);
    const senhaConfere = usuario ? await bcrypt.compare(senha, usuario.senhaHash) : false;

    // A mesma mensagem para e-mail inexistente e senha errada, para nao revelar quais e-mails existem
    if (!usuario || !senhaConfere) {
      return erro(res, 401, 'CREDENCIAIS_INVALIDAS', 'E-mail ou senha incorretos.');
    }
    if (!usuario.ativo) {
      return erro(res, 403, 'CONTA_BLOQUEADA', 'Esta conta está bloqueada.');
    }

    return res.json({ usuario: dadosPublicos(usuario), token: gerarToken(usuario) });
  } catch (e) {
    console.error(e);
    return erro(res, 500, 'ERRO_INTERNO', 'Erro inesperado no servidor.');
  }
}

// GET /auth/eu  (rota protegida)
async function eu(req, res) {
  try {
    const usuario = await Usuario.buscarPorId(req.usuario.id);
    if (!usuario || !usuario.ativo) {
      return erro(res, 401, 'SESSAO_INVALIDA', 'Sessão inválida. Entre novamente.');
    }
    return res.json({ usuario: dadosPublicos(usuario) });
  } catch (e) {
    console.error(e);
    return erro(res, 500, 'ERRO_INTERNO', 'Erro inesperado no servidor.');
  }
}

module.exports = { cadastrar, login, eu };