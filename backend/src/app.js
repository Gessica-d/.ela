const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const produtosRoutes = require('./routes/produtos.routes');
const authRoutes = require('./routes/auth.routes');
const perfilRoutes = require('./routes/perfil.routes');
const app = express();
const autenticar = require('./middlewares/autenticar');

app.use(cors());
app.use(express.json());
app.use('/perfil', perfilRoutes);


app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/health/db', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    const [linhas] = await pool.query('SHOW TABLES');
    const tabelas = linhas.map((linha) => Object.values(linha)[0]);
    res.json({ status: 'ok', tabelas });
  } catch (erro) {
    console.error('Erro ao conectar ao banco:', erro.message);
    res.status(500).json({ status: 'erro', mensagem: 'Falha ao conectar ao banco de dados.' });
  }
});
app.use('/produtos', autenticar, produtosRoutes);
app.use('/auth', authRoutes);
module.exports = app;