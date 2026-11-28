require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const SITE = 'https://archvrooms-app.netlify.app';

const ROMS = [
  { title: 'From Below', console: 'NES', file: 'from-below.nes', image: 'from.png' },
  { title: 'Böbl', console: 'NES', file: 'bobl.nes', image: 'bolb.png' },
  { title: 'Spacegulls', console: 'NES', file: 'spacegulls.nes', image: 'spacegulls.png' },
  { title: 'Street Fighter II', console: 'NES', file: 'streetFighterII.nes', image: 'street.png' },
  { title: 'Mortal Kombat', console: 'SFC', file: 'kombat.sfc', image: 'mkk.png' },
  { title: 'Metroid II Return of Samus', console: 'GB', file: 'MetroidII-Return-of-Samus.gb', image: 'metroid.png' },
  { title: 'Super Mario World', console: 'SFC', file: 'Super-Mario-World.sfc', image: 'supermario.png' },
];

const PLANS = [
  { id: 1, name: 'Basic', price: 9.99, description: 'Acesso ao acervo 8-bit', accessLevel: 1 },
  { id: 2, name: 'Pro', price: 19.99, description: 'Acesso completo 16-bit', accessLevel: 2 },
  { id: 3, name: 'Ultimate', price: 29.99, description: 'Acesso total ao arquivo', accessLevel: 3 },
];

async function main() {
  for (const plan of PLANS) {
    const { id, ...data } = plan;
    await prisma.plan.upsert({ where: { id }, update: {}, create: data });
  }
  console.log(`${PLANS.length} planos garantidos`);

  for (const rom of ROMS) {
    const data = {
      title: rom.title,
      console: rom.console,
      image: `${SITE}/${rom.image}`,
      fileUrl: `${SITE}/${rom.file}`,
      fileName: rom.file,
      accessLevel: 0,
      planId: null,
    };

    const existing = await prisma.game.findFirst({ where: { title: rom.title } });

    if (existing) {
      await prisma.game.update({ where: { id: existing.id }, data });
    } else {
      await prisma.game.create({ data });
    }
  }
  console.log(`${ROMS.length} jogos criados ou atualizados`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
