const pool = require('../config/db');

// Nomes das colunas no seu banco. Se forem diferentes, ajuste SO aqui.
const COL = {
  id: 'idUsuario',
  nome: 'nome',
  email: 'email',
  senha: 'senha',
  papel: 'tipo',
  ativo: 'ativo',
};

// O "AS" devolve sempre os mesmos nomes para o resto do codigo
const CAMPOS = `${COL.id} AS id, ${COL.nome} AS nome, ${COL.email} AS email,
  ${COL.senha} AS senhaHash, ${COL.papel} AS papel, ${COL.ativo} AS ativo`;

async function buscarPorEmail(email) {
  const [linhas] = await pool.execute(
    `SELECT ${CAMPOS} FROM usuario WHERE ${COL.email} = ?`,
    [email]
  );
  return linhas[0] || null;
}

async function buscarPorId(id) {
  const [linhas] = await pool.execute(
    `SELECT ${CAMPOS} FROM usuario WHERE ${COL.id} = ?`,
    [id]
  );
  return linhas[0] || null;
}

async function criar({ nome, email, senhaHash }) {
  const [resultado] = await pool.execute(
    `INSERT INTO usuario (${COL.nome}, ${COL.email}, ${COL.senha}) VALUES (?, ?, ?)`,
    [nome, email, senhaHash]
  );
  return resultado.insertId;
}
// Colunas da recuperacao de senha (criadas no Passo 1)
const REC = {
  hash: 'recuperacaoCodigoHash',
  expira: 'recuperacaoExpiraEm',
  tentativas: 'recuperacaoTentativas',
};

async function salvarCodigoRecuperacao(id, codigoHash, minutosDeValidade) {
  await pool.execute(
    `UPDATE usuario
        SET ${REC.hash} = ?,
            ${REC.expira} = DATE_ADD(NOW(), INTERVAL ? MINUTE),
            ${REC.tentativas} = 0
      WHERE ${COL.id} = ?`,
    [codigoHash, minutosDeValidade, id]
  );
}

async function buscarDadosRecuperacao(id) {
  const [linhas] = await pool.execute(
    `SELECT ${REC.hash} AS hash,
            ${REC.tentativas} AS tentativas,
            (${REC.expira} IS NOT NULL AND ${REC.expira} > NOW()) AS valido,
            TIMESTAMPDIFF(SECOND, NOW(), ${REC.expira}) AS segundosRestantes
       FROM usuario
      WHERE ${COL.id} = ?`,
    [id]
  );
  const linha = linhas[0];
  if (!linha) return null;

  return {
    hash: linha.hash,
    tentativas: Number(linha.tentativas),
    valido: Boolean(linha.valido),
    segundosRestantes: linha.segundosRestantes === null ? 0 : Number(linha.segundosRestantes),
  };
}

async function registrarTentativaErrada(id) {
  await pool.execute(
    `UPDATE usuario SET ${REC.tentativas} = ${REC.tentativas} + 1 WHERE ${COL.id} = ?`,
    [id]
  );
}

// Troca a senha e apaga o codigo (uso unico)
async function redefinirSenha(id, senhaHash) {
  await pool.execute(
    `UPDATE usuario
        SET ${COL.senha} = ?,
            ${REC.hash} = NULL,
            ${REC.expira} = NULL,
            ${REC.tentativas} = 0
      WHERE ${COL.id} = ?`,
    [senhaHash, id]
  );
}

module.exports = {
  buscarPorEmail,
  buscarPorId,
  criar,
  salvarCodigoRecuperacao,
  buscarDadosRecuperacao,
  registrarTentativaErrada,
  redefinirSenha,
};