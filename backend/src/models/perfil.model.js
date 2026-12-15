const pool = require('../config/db');

// Nomes das tabelas e colunas do banco
const T = {
  perfil: {
    tabela: 'PerfilAlimentar',
    id: 'idPerfilAlimentar',
    usuario: 'idUsuario',
    objetivo: 'objetivo',
    atualizado: 'atualizadoEm',
  },
  filtro: { tabela: 'PerfilFiltro', perfil: 'idPerfil', codigo: 'codigo', tipo: 'tipo' },
    limite: {
    tabela: 'PerfilLimite',
    perfil: 'perfilId',
    nutriente: 'nutriente',
    valor: 'valor',
    ativo: 'ativo',
  },
};

// Le o perfil completo de um usuario. Devolve null se ele ainda nao criou.
async function buscarPorUsuario(idUsuario) {
  const { perfil: P, filtro: F, limite: L } = T;

  const [perfis] = await pool.execute(
    `SELECT ${P.id} AS id, ${P.objetivo} AS objetivo, ${P.atualizado} AS atualizadoEm
       FROM ${P.tabela} WHERE ${P.usuario} = ?`,
    [idUsuario]
  );
  if (perfis.length === 0) return null;
  const perfil = perfis[0];

  const [filtros] = await pool.execute(
    `SELECT ${F.codigo} AS codigo, ${F.tipo} AS tipo FROM ${F.tabela} WHERE ${F.perfil} = ?`,
    [perfil.id]
  );

  const [limites] = await pool.execute(
    `SELECT ${L.nutriente} AS nutriente, ${L.valor} AS valor, ${L.ativo} AS ativo
       FROM ${L.tabela} WHERE ${L.perfil} = ?`,
    [perfil.id]
  );

  return {
    id: perfil.id,
    objetivo: perfil.objetivo,
    atualizadoEm: perfil.atualizadoEm,
    filtros,
    // O MySQL devolve DECIMAL como texto ("5.00") e TINYINT como 0/1: converte aqui
    limites: limites.map((limite) => ({
      nutriente: limite.nutriente,
      valor: limite.valor === null ? null : Number(limite.valor),
      ativo: Boolean(limite.ativo),
    })),
  };
}

// Cria ou atualiza o perfil inteiro, tudo ou nada (transacao).
async function salvar(idUsuario, { objetivo, filtros, limites }) {
  const { perfil: P, filtro: F, limite: L } = T;
  const conexao = await pool.getConnection();

  try {
    await conexao.beginTransaction();

    const [existentes] = await conexao.execute(
      `SELECT ${P.id} AS id FROM ${P.tabela} WHERE ${P.usuario} = ?`,
      [idUsuario]
    );

    let idPerfil;
    const criado = existentes.length === 0;

    if (criado) {
      const [resultado] = await conexao.execute(
        `INSERT INTO ${P.tabela} (${P.usuario}, ${P.objetivo}) VALUES (?, ?)`,
        [idUsuario, objetivo]
      );
      idPerfil = resultado.insertId;
    } else {
      idPerfil = existentes[0].id;
      await conexao.execute(
        `UPDATE ${P.tabela} SET ${P.objetivo} = ?, ${P.atualizado} = CURRENT_TIMESTAMP
          WHERE ${P.id} = ?`,
        [objetivo, idPerfil]
      );
    }

    // Filtros: apaga os antigos e grava os novos
    await conexao.execute(`DELETE FROM ${F.tabela} WHERE ${F.perfil} = ?`, [idPerfil]);
    if (filtros.length > 0) {
      await conexao.query(
        `INSERT INTO ${F.tabela} (${F.perfil}, ${F.codigo}, ${F.tipo}) VALUES ?`,
        [filtros.map((filtro) => [idPerfil, filtro.codigo, filtro.tipo])]
      );
    }

    // Limites: idem
    await conexao.execute(`DELETE FROM ${L.tabela} WHERE ${L.perfil} = ?`, [idPerfil]);
    if (limites.length > 0) {
      await conexao.query(
        `INSERT INTO ${L.tabela} (${L.perfil}, ${L.nutriente}, ${L.valor}, ${L.ativo}) VALUES ?`,
        [limites.map((limite) => [idPerfil, limite.nutriente, limite.valor, limite.ativo ? 1 : 0])]
      );
    }

    await conexao.commit();
    return { idPerfil, criado };
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

module.exports = { buscarPorUsuario, salvar };