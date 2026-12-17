const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuario.model');
const crypto = require('crypto');
const { enviarEmail } = require('../services/email.service');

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
const MINUTOS_VALIDADE = 15;
const MAX_TENTATIVAS = 5;
const INTERVALO_REENVIO_SEGUNDOS = 60;
const MENSAGEM_GENERICA =
  'Se este e-mail estiver cadastrado, enviamos um código de 6 dígitos. Ele vale por 15 minutos.';

// POST /auth/esqueci-senha
async function esqueciSenha(req, res) {
  try {
    const corpo = req.body || {};
    const email = String(corpo.email || '').trim().toLowerCase();

    if (!REGEX_EMAIL.test(email) || email.length > 150) {
      return erro(res, 400, 'EMAIL_INVALIDO', 'Informe um e-mail válido.');
    }

    const usuario = await Usuario.buscarPorEmail(email);

    if (usuario && usuario.ativo) {
      const dados = await Usuario.buscarDadosRecuperacao(usuario.id);
      const enviadoHaPouco =
        dados &&
        dados.valido &&
        dados.segundosRestantes > MINUTOS_VALIDADE * 60 - INTERVALO_REENVIO_SEGUNDOS;

      if (!enviadoHaPouco) {
        const codigo = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
        const codigoHash = await bcrypt.hash(codigo, 10);
        await Usuario.salvarCodigoRecuperacao(usuario.id, codigoHash, MINUTOS_VALIDADE);

        try {
          const visualizacao = await enviarEmail({
            para: usuario.email,
            assunto: 'ELA: código para redefinir sua senha',
            texto:
              `Olá, ${usuario.nome}.\n\n` +
              `Seu código para redefinir a senha do ELA é: ${codigo}\n\n` +
              `Ele vale por ${MINUTOS_VALIDADE} minutos e só pode ser usado uma vez.\n` +
              'Se você não pediu isso, ignore esta mensagem: sua senha continua a mesma.',
          });
          if (visualizacao) console.log('[E-MAIL DE TESTE] Veja a mensagem em:', visualizacao);
        } catch (falhaNoEnvio) {
          // A resposta ao app continua igual, para nao revelar se o e-mail existe
          console.error('Falha ao enviar o e-mail de recuperacao:', falhaNoEnvio.message);
        }
      }
    }

    // Mesma resposta exista ou nao o e-mail
    return res.json({ mensagem: MENSAGEM_GENERICA });
  } catch (e) {
    console.error(e);
    return erro(res, 500, 'ERRO_INTERNO', 'Erro inesperado no servidor.');
  }
}

// POST /auth/redefinir-senha
async function redefinirSenha(req, res) {
  try {
    const corpo = req.body || {};
    const email = String(corpo.email || '').trim().toLowerCase();
    const codigo = String(corpo.codigo || '').trim();
    const novaSenha = String(corpo.novaSenha || '');

    if (!REGEX_EMAIL.test(email) || email.length > 150) {
      return erro(res, 400, 'EMAIL_INVALIDO', 'Informe um e-mail válido.');
    }
    if (!/^\d{6}$/.test(codigo)) {
      return erro(res, 400, 'CODIGO_INVALIDO', 'O código tem 6 números.');
    }
    if (novaSenha.length < 8 || novaSenha.length > 72) {
      return erro(res, 400, 'SENHA_INVALIDA', 'A senha deve ter de 8 a 72 caracteres.');
    }

    // Uma unica mensagem para todos os motivos de falha
    const recusar = () =>
      erro(res, 400, 'CODIGO_INVALIDO', 'Código inválido ou expirado. Peça um novo.');

    const usuario = await Usuario.buscarPorEmail(email);
    if (!usuario || !usuario.ativo) return recusar();

    const dados = await Usuario.buscarDadosRecuperacao(usuario.id);
    if (!dados || !dados.hash || !dados.valido || dados.tentativas >= MAX_TENTATIVAS) {
      return recusar();
    }

    const confere = await bcrypt.compare(codigo, dados.hash);
    if (!confere) {
      await Usuario.registrarTentativaErrada(usuario.id);
      return recusar();
    }

    const senhaHash = await bcrypt.hash(novaSenha, 10);
    await Usuario.redefinirSenha(usuario.id, senhaHash);

    return res.json({ mensagem: 'Senha alterada. Entre com a nova senha.' });
  } catch (e) {
    console.error(e);
    return erro(res, 500, 'ERRO_INTERNO', 'Erro inesperado no servidor.');
  }
}
module.exports = { cadastrar, login, eu, esqueciSenha, redefinirSenha };