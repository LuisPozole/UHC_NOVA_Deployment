const nodemailer = require('nodemailer');

let transporter;

async function getTransporter() {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  console.log(`✉️ Correo configurado usando SMTP: ${process.env.SMTP_HOST || "smtp.gmail.com"}`);

  return transporter;
}

const getEmailTemplate = (title, content) => `
<div style="background-color: #04030e; padding: 40px 20px; font-family: 'Arial', sans-serif; color: #ffffff;">
  <table width="100%" align="center" style="max-width: 600px; margin: 0 auto; background-color: #120926; border: 1px solid #331d59; border-radius: 12px; overflow: hidden;" cellpadding="0" cellspacing="0">
    <tr>
      <td style="padding: 40px 30px; text-align: center; background: #0b0617;">
        <h1 style="margin: 0; font-size: 32px; color: #b478ff; letter-spacing: 4px; text-transform: uppercase; font-weight: 800; border-bottom: 2px solid #2F4BC0; padding-bottom: 15px; display: inline-block;">UHC NOVA</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 40px 30px; text-align: center;">
        <h2 style="margin-top: 0; color: #ffffff; font-size: 20px; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 25px;">${title}</h2>
        <div style="color: #c4b5e3; font-size: 16px; line-height: 1.6; text-align: left;">
          ${content}
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 20px; text-align: center; background: #080411; border-top: 1px solid #1f1235;">
        <p style="margin: 0; color: #5c4782; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">◆ Solo los más fuertes sobreviven ◆</p>
      </td>
    </tr>
  </table>
</div>
`;

const sendWelcomeEmail = async (email, username) => {
  const mailer = await getTransporter();
  
  const info = await mailer.sendMail({
    from: '"UHC NOVA STAFF" <' + (process.env.SMTP_USER || 'no-reply@uhcnova.local') + '>',
    to: email,
    subject: "¡Bienvenido a UHC NOVA!",
    text: `Hola ${username}, ¡Bienvenido a UHC NOVA! Estamos felices de tenerte con nosotros.`,
    html: getEmailTemplate(
      "¡Reclutamiento Confirmado!",
      `<p style="font-size: 18px; color: #ffffff; margin-bottom: 20px;">Saludos, <strong style="color: #b478ff;">${username}</strong>.</p>
       <p style="margin-bottom: 15px;">El alto mando ha confirmado tu registro en el nexo central de <strong>UHC NOVA</strong>.</p>
       <p style="margin-bottom: 30px;">Estás a un paso de forjar tu leyenda. Prepara a tu escuadrón y mantente alerta a las próximas transmisiones.</p>
       <div style="text-align: center;">
         <a href="http://localhost:5173/login" style="display: inline-block; padding: 14px 30px; background-color: #2F4BC0; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; border: 1px solid #b478ff;">Entrar al Nexo</a>
       </div>`
    ),
  });

  console.log("=========================================");
  console.log("📨 CORREO DE BIENVENIDA ENVIADO A: ", email);
  console.log("=========================================");
};

const sendPasswordResetEmail = async (email, token) => {
  const mailer = await getTransporter();
  const resetUrl = `http://localhost:5173/reset-password/${token}`;
  
  const info = await mailer.sendMail({
    from: '"UHC NOVA STAFF" <' + (process.env.SMTP_USER || 'no-reply@uhcnova.local') + '>',
    to: email,
    subject: "UHC NOVA - Recuperación de contraseña",
    text: `Has solicitado restablecer tu contraseña. Haz clic aquí: ${resetUrl}`,
    html: getEmailTemplate(
      "Protocolo de Recuperación",
      `<p style="margin-bottom: 15px;">Se ha detectado una solicitud de restablecimiento de mapa de credenciales para tu registro en UHC NOVA.</p>
       <p style="margin-bottom: 30px;">Si fuiste tú quien inició este protocolo, accede al siguiente enlace cifrado para forjar tu nueva contraseña (válido por 1 hora):</p>
       <div style="text-align: center; margin-bottom: 30px;">
         <a href="${resetUrl}" style="display: inline-block; padding: 14px 30px; background-color: #b478ff; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; border: 1px solid #2F4BC0;">Actualizar Credenciales</a>
       </div>
       <p style="font-size: 13px; color: #5c4782; border-top: 1px solid #1f1235; padding-top: 15px;">Si no fuiste tú, ignora o reporta esta transmisión.</p>`
    ),
  });

  console.log("=========================================");
  console.log("📨 CORREO DE RECUPERACIÓN ENVIADO A: ", email);
  console.log("=========================================");
};

const sendTeamInviteEmail = async (email, teamName, inviterUsername) => {
  const mailer = await getTransporter();
  
  await mailer.sendMail({
    from: '"UHC NOVA STAFF" <' + (process.env.SMTP_USER || 'no-reply@uhcnova.local') + '>',
    to: email,
    subject: `¡Has sido convocado al escuadrón ${teamName}!`,
    text: `Hola, ${inviterUsername} te ha invitado a unirte a su escuadrón ${teamName}. Inicia sesión en UHC NOVA para aceptarla.`,
    html: getEmailTemplate(
      "¡Llamado a las Armas!",
      `<p style="font-size: 16px; margin-bottom: 20px;">Atención, combatiente.</p>
       <p style="margin-bottom: 15px;">El comandante <strong style="color: #b478ff;">>${inviterUsername}</strong> te ha reclutado para formar filas en su escuadrón <strong>${teamName}</strong>.</p>
       <p style="margin-bottom: 30px;">Tus aliados te requieren con urgencia. Ingresa a la Plataforma Central para Aceptar o Denegar el ingreso.</p>
       <div style="text-align: center; margin-bottom: 10px;">
         <a href="http://localhost:5173/dashboard" style="display: inline-block; padding: 14px 30px; background-color: #2F4BC0; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; border: 1px solid #b478ff;">Entrar al Nexo</a>
       </div>`
    ),
  });

  console.log("=========================================");
  console.log("📨 CORREO DE INVITACIÓN ENVIADO A: ", email);
  console.log("=========================================");
};

module.exports = {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendTeamInviteEmail
};
