// prisma/seed.js
import prisma from '../src/config/database.js';
import bcrypt from 'bcryptjs';

async function main() {
  const hash = await bcrypt.hash('admin123', 10);
  await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', password: hash },
  });
  console.log('Seeded: admin / admin123');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());