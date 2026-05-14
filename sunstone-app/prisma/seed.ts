/**
 * Prisma seed — minimal canonical data for local dev.
 *
 * Run with: npm run seed
 *
 * Seeds:
 *   - 1 sample Campus (Greater Noida College of Engineering)
 *   - Role taxonomy (10 roles)
 *   - 1 sample placement-cycle recruitment history
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedRoleTaxonomy() {
  const roles = [
    {
      slug: "data-analyst",
      displayName: "Data Analyst",
      category: "Data",
      description: "Analyses datasets to find business-relevant insights.",
      expectedSkills: ["Excel", "SQL", "Pivot Tables", "Business Communication"],
      skillWeights: {
        excel: 0.25,
        sql: 0.3,
        statistics: 0.15,
        communication: 0.15,
        business_acumen: 0.15,
      },
      isCore: true,
    },
    {
      slug: "data-engineer",
      displayName: "Data Engineer",
      category: "Data",
      description: "Builds and maintains data pipelines and warehouses.",
      expectedSkills: ["SQL", "Python", "ETL", "Cloud (AWS/GCP)"],
      skillWeights: { sql: 0.25, python: 0.25, etl: 0.25, cloud: 0.25 },
      isCore: true,
    },
    {
      slug: "software-engineer",
      displayName: "Software Engineer",
      category: "Engineering",
      description: "Builds and ships software products.",
      expectedSkills: ["JavaScript/TypeScript", "Python", "Git", "System Design"],
      skillWeights: {
        programming: 0.35,
        system_design: 0.2,
        problem_solving: 0.25,
        collaboration: 0.2,
      },
      isCore: true,
    },
    {
      slug: "product-manager",
      displayName: "Product Manager",
      category: "Product",
      description: "Owns product roadmap, user research, and shipped outcomes.",
      expectedSkills: [
        "User Research",
        "Prioritisation",
        "Business Communication",
        "Data Analysis",
      ],
      skillWeights: {
        product_sense: 0.3,
        communication: 0.25,
        analytics: 0.2,
        leadership: 0.25,
      },
      isCore: true,
    },
    {
      slug: "business-analyst",
      displayName: "Business Analyst",
      category: "Business",
      description: "Bridges product and business teams with data-led insight.",
      expectedSkills: ["Excel", "SQL", "Process Mapping", "Stakeholder Mgmt"],
      skillWeights: {
        analytics: 0.3,
        communication: 0.25,
        domain_knowledge: 0.25,
        excel: 0.2,
      },
      isCore: true,
    },
    {
      slug: "ux-designer",
      displayName: "UX / Product Designer",
      category: "Design",
      description: "Designs user experiences and interfaces.",
      expectedSkills: ["Figma", "User Research", "Prototyping", "Visual Design"],
      skillWeights: {
        design_sense: 0.35,
        research: 0.2,
        prototyping: 0.25,
        collaboration: 0.2,
      },
      isCore: false,
    },
    {
      slug: "marketing-associate",
      displayName: "Marketing Associate",
      category: "Marketing",
      description: "Drives marketing campaigns and content.",
      expectedSkills: ["Content Writing", "SEO", "Analytics", "Campaign Mgmt"],
      skillWeights: {
        content: 0.3,
        analytics: 0.25,
        seo: 0.2,
        creativity: 0.25,
      },
      isCore: false,
    },
    {
      slug: "sales-business-development",
      displayName: "Sales / Business Development",
      category: "Sales",
      description: "Drives revenue and partnerships.",
      expectedSkills: ["Communication", "Negotiation", "CRM", "Domain Knowledge"],
      skillWeights: {
        communication: 0.35,
        persuasion: 0.25,
        domain: 0.2,
        resilience: 0.2,
      },
      isCore: false,
    },
    {
      slug: "operations-associate",
      displayName: "Operations Associate",
      category: "Operations",
      description: "Manages day-to-day operations and process improvement.",
      expectedSkills: ["Excel", "Process Mapping", "Problem Solving", "Reporting"],
      skillWeights: {
        process: 0.3,
        analytics: 0.25,
        execution: 0.25,
        communication: 0.2,
      },
      isCore: false,
    },
    {
      slug: "consultant",
      displayName: "Consultant",
      category: "Consulting",
      description: "Solves business problems for clients across industries.",
      expectedSkills: [
        "Structured Thinking",
        "Excel / PowerPoint",
        "Business Communication",
        "Domain Expertise",
      ],
      skillWeights: {
        structured_thinking: 0.3,
        communication: 0.25,
        analytics: 0.25,
        domain: 0.2,
      },
      isCore: false,
    },
  ];

  for (const role of roles) {
    await prisma.roleTaxonomy.upsert({
      where: { slug: role.slug },
      update: role,
      create: role,
    });
  }
  console.log(`✓ Seeded ${roles.length} roles`);
}

async function seedCampus() {
  const existing = await prisma.campus.findFirst({
    where: { name: "Greater Noida College of Engineering" },
  });

  if (existing) {
    console.log("✓ Sample campus already exists");
    return existing;
  }

  const campus = await prisma.campus.create({
    data: {
      name: "Greater Noida College of Engineering",
      city: "Greater Noida",
      region: "Delhi NCR",
      tier: "TIER_2",
      partnerSince: new Date("2022-06-01"),
      totalStudents: 1240,
      activeCohorts: 4,
      coordinatorIds: [],
    },
  });
  console.log(`✓ Seeded campus: ${campus.name}`);
  return campus;
}

async function seedRecruitmentHistory(campusId: string) {
  const dataAnalyst = await prisma.roleTaxonomy.findUnique({
    where: { slug: "data-analyst" },
  });
  if (!dataAnalyst) return;

  const records = [
    { companyName: "Cognizant", year: 2024, hiresCount: 14, averageSalary: 480000 },
    { companyName: "Genpact", year: 2024, hiresCount: 9, averageSalary: 520000 },
    { companyName: "Mu Sigma", year: 2024, hiresCount: 4, averageSalary: 620000 },
    { companyName: "Cognizant", year: 2023, hiresCount: 12, averageSalary: 460000 },
    { companyName: "Genpact", year: 2023, hiresCount: 8, averageSalary: 500000 },
  ];

  for (const r of records) {
    await prisma.recruitmentHistory.upsert({
      where: { id: `${campusId}-${r.companyName}-${r.year}-${dataAnalyst.id}` },
      update: {},
      create: {
        id: `${campusId}-${r.companyName}-${r.year}-${dataAnalyst.id}`,
        campusId,
        roleId: dataAnalyst.id,
        skillsScreened: ["Excel", "SQL", "Business Communication"],
        source: "seed",
        ...r,
      },
    });
  }
  console.log(`✓ Seeded ${records.length} recruitment history records`);
}

async function main() {
  console.log("🌱 Seeding Sunstone database...");
  await seedRoleTaxonomy();
  const campus = await seedCampus();
  await seedRecruitmentHistory(campus.id);
  console.log("✅ Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
