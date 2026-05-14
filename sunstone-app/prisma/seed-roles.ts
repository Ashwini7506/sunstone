/**
 * RoleTaxonomy seed — the set of roles Sunstone targets. Idempotent (upsert
 * by slug). Skill weights and expected skills come from FRD/Architecture docs.
 *
 * Run: npx tsx prisma/seed-roles.ts
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const ROLES = [
  {
    slug: "product-manager",
    displayName: "Product Manager",
    category: "product",
    description:
      "Defines what to build and why. Owns roadmap, prioritisation, and outcomes.",
    skillWeights: {
      "product-sense": 0.25,
      "user-research": 0.15,
      "data-analysis": 0.15,
      "prioritisation-frameworks": 0.15,
      "stakeholder-communication": 0.15,
      "prd-writing": 0.1,
      "metrics-design": 0.05,
    },
    expectedSkills: [
      "product-sense",
      "user-research",
      "data-analysis",
      "prioritisation-frameworks",
      "stakeholder-communication",
      "prd-writing",
      "metrics-design",
      "wireframing",
      "experiment-design",
    ],
    isCore: true,
  },
  {
    slug: "software-engineer",
    displayName: "Software Engineer",
    category: "engineering",
    description: "Builds production systems end-to-end.",
    skillWeights: {
      "data-structures": 0.2,
      algorithms: 0.15,
      "system-design": 0.15,
      "language-fluency": 0.15,
      git: 0.1,
      "testing-debugging": 0.1,
      "api-design": 0.1,
      "shipped-projects": 0.05,
    },
    expectedSkills: [
      "data-structures",
      "algorithms",
      "system-design",
      "language-fluency",
      "git",
      "testing-debugging",
      "api-design",
      "shipped-projects",
    ],
    isCore: true,
  },
  {
    slug: "data-analyst",
    displayName: "Data Analyst",
    category: "data",
    description: "Turns business questions into queries, dashboards, and insights.",
    skillWeights: {
      sql: 0.25,
      excel: 0.15,
      "data-visualisation": 0.15,
      "statistics-basics": 0.15,
      "business-context": 0.15,
      python: 0.1,
      "stakeholder-communication": 0.05,
    },
    expectedSkills: [
      "sql",
      "excel",
      "power-bi-or-tableau",
      "data-visualisation",
      "statistics-basics",
      "business-context",
      "python",
      "stakeholder-communication",
    ],
    isCore: true,
  },
  {
    slug: "data-engineer",
    displayName: "Data Engineer",
    category: "data",
    description: "Builds pipelines that move and transform data reliably at scale.",
    skillWeights: {
      sql: 0.2,
      python: 0.15,
      etl: 0.15,
      "cloud-data-warehouses": 0.15,
      "data-modelling": 0.15,
      airflow: 0.1,
      "stream-processing": 0.1,
    },
    expectedSkills: [
      "sql",
      "python",
      "etl",
      "cloud-data-warehouses",
      "data-modelling",
      "airflow",
      "stream-processing",
      "git",
    ],
    isCore: true,
  },
  {
    slug: "data-scientist",
    displayName: "Data Scientist",
    category: "data",
    description: "Builds models and runs experiments to drive product/business decisions.",
    skillWeights: {
      "statistics-rigor": 0.2,
      "machine-learning": 0.2,
      python: 0.15,
      sql: 0.1,
      "experiment-design": 0.15,
      "business-context": 0.1,
      "communicating-results": 0.1,
    },
    expectedSkills: [
      "statistics-rigor",
      "machine-learning",
      "python",
      "sql",
      "experiment-design",
      "business-context",
      "communicating-results",
      "feature-engineering",
    ],
    isCore: false,
  },
  {
    slug: "ux-product-designer",
    displayName: "UX / Product Designer",
    category: "design",
    description: "Designs the end-to-end product experience: research, IA, UI, prototyping.",
    skillWeights: {
      "user-research": 0.2,
      "interaction-design": 0.2,
      "visual-design": 0.15,
      "prototyping-tools": 0.15,
      "design-systems": 0.1,
      "usability-testing": 0.1,
      "shipping-with-engineers": 0.1,
    },
    expectedSkills: [
      "user-research",
      "interaction-design",
      "visual-design",
      "figma",
      "design-systems",
      "usability-testing",
      "wireframing",
      "shipping-with-engineers",
    ],
    isCore: false,
  },
  {
    slug: "business-analyst",
    displayName: "Business Analyst",
    category: "business",
    description: "Bridges business and tech: requirements, process, reporting.",
    skillWeights: {
      "requirements-gathering": 0.2,
      sql: 0.15,
      excel: 0.15,
      "process-mapping": 0.15,
      "stakeholder-communication": 0.15,
      "business-context": 0.1,
      "data-visualisation": 0.1,
    },
    expectedSkills: [
      "requirements-gathering",
      "sql",
      "excel",
      "process-mapping",
      "stakeholder-communication",
      "business-context",
      "data-visualisation",
      "documentation",
    ],
    isCore: false,
  },
  {
    slug: "consultant",
    displayName: "Consultant",
    category: "consulting",
    description: "Solves ambiguous business problems for clients with structured thinking.",
    skillWeights: {
      "case-frameworks": 0.2,
      "structured-thinking": 0.2,
      "client-communication": 0.15,
      "excel-modelling": 0.15,
      "industry-fluency": 0.1,
      "slide-storytelling": 0.1,
      "data-analysis": 0.1,
    },
    expectedSkills: [
      "case-frameworks",
      "structured-thinking",
      "client-communication",
      "excel-modelling",
      "industry-fluency",
      "slide-storytelling",
      "data-analysis",
      "primary-research",
    ],
    isCore: false,
  },
];

async function main() {
  for (const role of ROLES) {
    await db.roleTaxonomy.upsert({
      where: { slug: role.slug },
      update: {
        displayName: role.displayName,
        category: role.category,
        description: role.description,
        skillWeights: role.skillWeights,
        expectedSkills: role.expectedSkills,
        isCore: role.isCore,
      },
      create: role,
    });
    console.log(`✓ ${role.displayName} (${role.slug})`);
  }
  const total = await db.roleTaxonomy.count();
  console.log(`\nTotal roles seeded: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
