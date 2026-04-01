const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const users = await prisma.user.findMany({ include: { team: true, captainOf: true }});
    console.log("Users:", JSON.stringify(users, null, 2));
    
    const teams = await prisma.team.findMany();
    console.log("Teams:", JSON.stringify(teams, null, 2));

    const apps = await prisma.application.findMany();
    console.log("Apps:", JSON.stringify(apps, null, 2));
  } catch (error) {
    console.error("Error connecting to prisma:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
