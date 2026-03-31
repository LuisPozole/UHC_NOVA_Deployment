const nodemailer = require('nodemailer');

// Variable global para reutilizar el transport y cuenta de prueba
let transporter;
let testAccount;

async function getTransporter() {
  if (transporter) return transporter;

  // Generar cuenta de prueba en Ethereal automáticamente
  testAccount = await nodemailer.createTestAccount();

  transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: testAccount.user, // generated ethereal user
      pass: testAccount.pass, // generated ethereal password
    },
  });

  console.log(`✉️ Correo configurado (Pruebas). Credenciales Ethereal temporales:`);
  console.log(`   User: ${testAccount.user}`);
  console.log(`   Pass: ${testAccount.pass}`);

  return transporter;
}

const sendVerificationEmail = async (email, token) => {
  const mailer = await getTransporter();
  const verifyUrl = `http://localhost:5173/verify-email/${token}`;
  
  const info = await mailer.sendMail({
    from: '"UHC NOVA Auth" <auth@uhcnova.local>',
    to: email,
    subject: "UHC NOVA - Verifica tu cuenta",
    text: `Bienvenido a UHC NOVA. Verifica tu cuenta aquí: ${verifyUrl}`,
    html: `
      <h2>Bienvenido a UHC NOVA</h2>
      <p>Para completar tu registro, haz clic en el siguiente enlace:</p>
      <a href="${verifyUrl}" style="padding:10px 20px; background:#b478ff; color:#fff; text-decoration:none; border-radius:5px">Verificar Cuenta</a>
    `,
  });

  console.log("=========================================");
  console.log("📨 CORREO DE VERIFICACIÓN ENVIADO");
  console.log("URL DE VISTA PREVIA: %s", nodemailer.getTestMessageUrl(info));
  console.log("=========================================");
};

const sendPasswordResetEmail = async (email, token) => {
  const mailer = await getTransporter();
  const resetUrl = `http://localhost:5173/reset-password/${token}`;
  
  const info = await mailer.sendMail({
    from: '"UHC NOVA Auth" <auth@uhcnova.local>',
    to: email,
    subject: "UHC NOVA - Recuperación de contraseña",
    text: `Has solicitado restablecer tu contraseña. Haz clic aquí: ${resetUrl}`,
    html: `
      <h2>Recuperación de contraseña</h2>
      <p>Si solicitaste restablecer tu contraseña, haz clic en el siguiente enlace:</p>
      <a href="${resetUrl}" style="padding:10px 20px; background:#2F4BC0; color:#fff; text-decoration:none; border-radius:5px">Cambiar Contraseña</a>
      <p>Si no lo solicitaste, puedes ignorar este correo.</p>
    `,
  });

  console.log("=========================================");
  console.log("📨 CORREO DE RECUPERACIÓN ENVIADO");
  console.log("URL DE VISTA PREVIA: %s", nodemailer.getTestMessageUrl(info));
  console.log("=========================================");
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail
};
