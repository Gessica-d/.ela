const jwt = require('jsonwebtoken');

function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const [tipo, token] = cabecalho.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'TOKEN_AUSENTE', mensagem: 'Faça login para continuar.' });
  }

  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: dados.id, papel: dados.papel };
    return next();
  } catch (e) {
    return res.status(401).json({ erro: 'TOKEN_INVALIDO', mensagem: 'Sessão expirada ou inválida. Entre novamente.' });
  }
}

module.exports = autenticar;