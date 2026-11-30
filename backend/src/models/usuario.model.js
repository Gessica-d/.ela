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

module.exports = { buscarPorEmail, buscarPorId, criar };