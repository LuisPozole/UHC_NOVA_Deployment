const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function makeAdmin(email) {
  if (!email) {
    console.error("⚠️ DEBES ESCRIBIR UN CORREO: node make-admin.js <tu-correo>");
    process.exit(1);
  }

  try {
    const user = await prisma.user.update({
      where: { email },
      data: { role: 'ADMIN' },
    });

    console.log(`✅ ¡ÉXITO! El usuario ${user.username} (${user.email}) ahora es ADMIN.`);
    console.log("Recarga la pantalla de Dashboard (F5) o sal y vuelve a entrar para ver el Centro de Mando.");
  } catch (error) {
    console.error("❌ ERROR: Al parecer ese correo no está registrado en la base de datos.");
  } finally {
    await prisma.$disconnect();
  }
}

makeAdmin(process.argv[2]);
