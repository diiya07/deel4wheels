import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { DEFAULT_SITE_SETTINGS } from '../src/lib/default-settings';
import { DEFAULT_FAQS, SAMPLE_CAR_GROUPS, SAMPLE_TESTIMONIALS } from './seed-data';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Deal4Wheels database...');

  // 1. Seed Initial SUPER_ADMIN from environment variables
  const superAdminEmail = process.env.INITIAL_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const superAdminPassword = process.env.INITIAL_SUPER_ADMIN_PASSWORD;
  const superAdminName = process.env.INITIAL_SUPER_ADMIN_NAME?.trim() || 'Deal4Wheels Super Admin';
  const superAdminMobile = process.env.INITIAL_SUPER_ADMIN_MOBILE?.trim() || '9876543210';

  if (!superAdminEmail || !superAdminPassword) {
    throw new Error(
      'INITIAL_SUPER_ADMIN_EMAIL and INITIAL_SUPER_ADMIN_PASSWORD environment variables are required to run seed.'
    );
  }

  const existingSuperAdmin = await prisma.adminUser.findUnique({
    where: { email: superAdminEmail },
  });

  if (!existingSuperAdmin) {
    const passwordHash = await bcrypt.hash(superAdminPassword, 12);
    const createdAdmin = await prisma.adminUser.create({
      data: {
        name: superAdminName,
        email: superAdminEmail,
        mobile: superAdminMobile,
        passwordHash,
        role: 'SUPER_ADMIN',
        mustChangePassword: true,
        isActive: true,
        notes: 'Initial SUPER_ADMIN created by seed script',
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: createdAdmin.id,
        actorEmail: createdAdmin.email,
        actorRole: createdAdmin.role,
        action: 'ADMIN_SEEDED',
        entityType: 'AdminUser',
        entityId: createdAdmin.id,
        summary: `Initial SUPER_ADMIN ${createdAdmin.email} seeded`,
      },
    });
    console.log(`Created initial SUPER_ADMIN: ${superAdminEmail}`);
  } else {
    console.log(`Initial SUPER_ADMIN already exists: ${superAdminEmail}`);
  }

  // 2. Seed Site Settings (only create missing keys so admin edits are preserved on re-seed)
  const settingEntries = Object.entries(DEFAULT_SITE_SETTINGS) as [string, unknown][];
  for (const [key, value] of settingEntries) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: {
        key,
        value: value as object,
      },
    });
  }
  console.log('Site settings ensured.');

  // 3. Seed 8 Sample Car Groups
  for (const group of SAMPLE_CAR_GROUPS) {
    await prisma.carGroup.upsert({
      where: { slug: group.slug },
      update: {},
      create: group,
    });
  }
  console.log(`Ensured ${SAMPLE_CAR_GROUPS.length} sample car groups.`);

  // 4. Seed 12 FAQs
  for (const faq of DEFAULT_FAQS) {
    await prisma.faqItem.upsert({
      where: { slug: faq.slug },
      update: {},
      create: faq,
    });
  }
  console.log(`Ensured ${DEFAULT_FAQS.length} FAQs.`);

  // 5. Seed Sample Testimonials if none exist
  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    for (const item of SAMPLE_TESTIMONIALS) {
      await prisma.testimonial.create({ data: item });
    }
    console.log(`Created ${SAMPLE_TESTIMONIALS.length} sample testimonials.`);
  }

  console.log('Deal4Wheels database seed complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
