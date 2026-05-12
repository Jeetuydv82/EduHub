import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  { name: "Technology", slug: "technology", description: "Latest in tech, programming, and digital innovation", color: "#083D77", icon: "Monitor" },
  { name: "Education", slug: "education", description: "Learning methodologies, study tips, and academic resources", color: "#2E86AB", icon: "BookOpen" },
  { name: "Career", slug: "career", description: "Career development, job hunting, and professional growth", color: "#A23B72", icon: "Briefcase" },
  { name: "Science", slug: "science", description: "Research, discoveries, and scientific breakthroughs", color: "#F18F01", icon: "Atom" },
  { name: "Business", slug: "business", description: "Entrepreneurship, management, and finance", color: "#C73E1D", icon: "TrendingUp" },
  { name: "Arts & Humanities", slug: "arts-humanities", description: "Literature, philosophy, history, and creative arts", color: "#6B4E71", icon: "Palette" },
];

async function main() {
  console.log("🌱 Seeding database...");

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  console.log(`✅ Created ${categories.length} categories`);

  const adminEmail = process.env.ADMIN_EMAIL;
  if (adminEmail) {
    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existingAdmin) {
      await prisma.user.create({
        data: {
          email: adminEmail,
          name: "Admin",
          role: "ADMIN",
        },
      });
      console.log(`✅ Created admin user: ${adminEmail}`);
    } else {
      await prisma.user.update({ where: { email: adminEmail }, data: { role: "ADMIN" } });
      console.log(`✅ Admin user already exists, ensured ADMIN role`);
    }
  }

  console.log("🎉 Seeding complete!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
