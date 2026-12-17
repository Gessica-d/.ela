require('dotenv').config({ quiet: true });
const nodemailer = require('nodemailer');

let transportePromessa = null;

async function criarTransporte() {
  // Com MAIL_HOST no .env: envio real por SMTP
  if (process.env.MAIL_HOST) {
    return nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT) || 587,
      secure: process.env.MAIL_SECURE === 'true',
      auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
    });
  }

  // Sem configuracao: conta de teste do Ethereal (nada e entregue a ninguem)
  const conta = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: conta.smtp.host,
    port: conta.smtp.port,
    secure: conta.smtp.secure,
    auth: { user: conta.user, pass: conta.pass },
  });
}

function obterTransporte() {
  if (!transportePromessa) {
    transportePromessa = criarTransporte().catch((erro) => {
      transportePromessa = null; // se falhar, tenta de novo na proxima vez
      throw erro;
    });
  }
  return transportePromessa;
}

// Envia um e-mail. No modo de teste, devolve o endereco para ver a mensagem.
async function enviarEmail({ para, assunto, texto }) {
  const transporte = await obterTransporte();
  const info = await transporte.sendMail({
    from: process.env.MAIL_FROM || 'ELA <nao-responda@ela.local>',
    to: para,
    subject: assunto,
    text: texto,
  });
  return nodemailer.getTestMessageUrl(info) || null;
}

module.exports = { enviarEmail };