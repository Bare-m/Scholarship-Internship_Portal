import "dotenv/config";
import bcrypt from "bcrypt";
import { randomBytes, randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import sequelize from "../config/database.js";
import initializeModels from "../models/index.js";
import { validateRegistration } from "../validators/auth.validators.js";

const require = createRequire(import.meta.url);
const { categories } = require("../../seeders/202607180001-seed-categories.cjs");
const BCRYPT_ROUNDS = 12;

const organizations = [
  {
    name: "Mekong Future Foundation",
    email: "accounts@mekong-future.example.test",
    contactEmail: "contact@mekong-future.example.test",
    phone: "+855 23 555 0141",
    description:
      "A fictional education nonprofit supporting equitable access to higher education and community-led learning in Cambodia.",
    website: "https://mekong-future.example",
  },
  {
    name: "Lotus STEM Initiative",
    email: "accounts@lotus-stem.example.test",
    contactEmail: "hello@lotus-stem.example.test",
    phone: "+855 23 555 0182",
    description:
      "A fictional learning initiative connecting students with science, technology, engineering, and health opportunities.",
    website: "https://lotus-stem.example",
  },
  {
    name: "Green Horizons Cambodia",
    email: "accounts@green-horizons.example.test",
    contactEmail: "programs@green-horizons.example.test",
    phone: "+855 63 555 0173",
    description:
      "A fictional nonprofit focused on climate resilience, sustainable agriculture, and environmental research.",
    website: "https://green-horizons.example",
  },
  {
    name: "Bright Path Education Trust",
    email: "accounts@bright-path.example.test",
    contactEmail: "education@bright-path.example.test",
    phone: "+855 12 555 0194",
    description:
      "A fictional education trust supporting first-generation learners, educators, and community programs.",
    website: "https://bright-path.example",
  },
  {
    name: "Angkor Digital Works",
    email: "accounts@angkor-digital.example.test",
    contactEmail: "talent@angkor-digital.example.test",
    phone: "+855 23 555 0165",
    description:
      "A fictional technology studio offering early-career experience in software, analytics, and digital design.",
    website: "https://angkor-digital.example",
  },
];

const students = [
  ["Sophea Chan", "Phnom Penh", "Royal University of Phnom Penh", "Computer Science", "Undergraduate", "3.62"],
  ["Dara Sok", "Siem Reap", "Angkor University", "Environmental Science", "Undergraduate", "3.48"],
  ["Sreymom Vann", "Battambang", "National University of Battambang", "Education", "Undergraduate", "3.77"],
  ["Vicheka Lim", "Phnom Penh", "Institute of Technology of Cambodia", "Civil Engineering", "Undergraduate", "3.54"],
  ["Borey Keo", "Kampong Cham", "Royal University of Agriculture", "Agricultural Economics", "Undergraduate", "3.41"],
  ["Malis Chea", "Kandal", "University of Health Sciences", "Public Health", "Undergraduate", "3.83"],
  ["Rithy Phan", "Takeo", "National University of Management", "Business Administration", "Undergraduate", "3.36"],
  ["Pisey Heng", "Kampot", "Royal University of Phnom Penh", "Social Work", "Undergraduate", "3.69"],
  ["Sokunthea Noun", "Preah Vihear", "Institute of Technology of Cambodia", "Information Technology", "Undergraduate", "3.58"],
  ["Vannak Pich", "Pursat", "Royal University of Agriculture", "Food Science", "Undergraduate", "3.72"],
  ["Rachana Meas", "Phnom Penh", "Limkokwing University of Creative Technology", "Graphic Design", "Undergraduate", "3.66"],
  ["Kosal Yim", "Kampong Thom", "University of Puthisastra", "Biomedical Science", "Undergraduate", "3.51"],
  ["Sophal Nuon", "Koh Kong", "Royal University of Phnom Penh", "Economics", "Undergraduate", "3.45"],
  ["Chenda Mao", "Banteay Meanchey", "National University of Battambang", "Mathematics Education", "Undergraduate", "3.79"],
];

const opportunitySpecs = [
  ["Mekong Future Leaders Scholarship", "scholarship", "business", 0, "published", 75, "Supports students who demonstrate academic commitment and a clear plan to contribute to their local community."],
  ["Women in STEM Advancement Award", "scholarship", "engineering", 1, "published", 90, "Provides tuition assistance and mentoring for women pursuing technical and engineering degrees."],
  ["Community Education Access Grant", "scholarship", "education", 0, "published", 60, "Helps students from underserved communities continue full-time study at an accredited institution."],
  ["Sustainable Agriculture Research Award", "scholarship", "agriculture", 2, "published", 82, "Supports student research into resilient food systems, soil health, and sustainable farming."],
  ["Data Science Excellence Scholarship", "scholarship", "information-technology", 4, "published", 105, "Recognizes strong academic work and a thoughtful approach to using data for public benefit."],
  ["Lotus Health Equity Bursary", "scholarship", "healthcare", 1, "published", 67, "Assists students preparing for careers that improve access to community health services."],
  ["Creative Futures Design Scholarship", "scholarship", "arts-and-design", 3, "published", 88, "Supports emerging designers whose work responds to local needs and cultural context."],
  ["Social Impact Research Fellowship", "scholarship", "social-sciences", 0, "published", 72, "Funds undergraduate research on education, inclusion, and community development."],
  ["First-Generation University Award", "scholarship", "education", 3, "published", 115, "Provides financial support and academic mentoring for first-generation university students."],
  ["Renewable Energy Engineering Scholarship", "scholarship", "engineering", 2, "published", 95, "Encourages study and applied projects in clean energy and reliable power systems."],
  ["Public Health Research Grant", "scholarship", "science", 1, "published", 78, "Supports student-led research addressing prevention and health education priorities."],
  ["Young Entrepreneurs Scholarship", "scholarship", "business", 4, "published", 110, "Helps students develop practical business skills and responsible early-stage ventures."],
  ["Cambodian Heritage and Language Award", "scholarship", "other", 3, "published", 100, "Supports academic work that preserves language, history, and community knowledge."],
  ["Climate Resilience Scholarship", "scholarship", "science", 2, "published", 84, "Supports study of climate adaptation, biodiversity, and evidence-based local planning."],
  ["Digital Learning Access Grant", "scholarship", "information-technology", 4, "published", 69, "Helps students build foundational digital skills and continue technology-focused study."],
  ["Rural Student Opportunity Fund", "scholarship", "agriculture", 0, "published", 120, "Assists rural learners with education costs and access to academic support."],
  ["Emerging Educators Scholarship", "scholarship", "education", 3, "published", 102, "Recognizes aspiring teachers committed to inclusive, student-centered learning."],
  ["Inclusive Technology Award", "scholarship", "information-technology", 1, "published", 76, "Supports accessible technology projects and students who want to broaden digital participation."],
  ["Junior Software Engineering Internship", "internship", "information-technology", 4, "published", 42, "A supervised placement working with a small product team on tested web application features."],
  ["Communications and Outreach Internship", "internship", "arts-and-design", 0, "published", 49, "Assists with clear program communications, event coordination, and community outreach."],
  ["Solar Operations Internship", "internship", "engineering", 2, "published", 55, "Provides field and office experience supporting the monitoring of small solar installations."],
  ["Agricultural Field Research Internship", "internship", "agriculture", 2, "published", 63, "Supports field observations, data collection, and reporting for sustainable agriculture projects."],
  ["Business Analytics Internship", "internship", "business", 4, "published", 38, "Helps prepare operational reports and summarize customer and program data for a mentor-led team."],
  ["Community Health Program Internship", "internship", "healthcare", 1, "published", 46, "Supports health education sessions, partner coordination, and non-clinical program reporting."],
  ["Policy Research Internship", "internship", "social-sciences", 3, "draft", 35, "Assists a research team with literature reviews, interview notes, and concise policy summaries."],
  ["Science Laboratory Assistant Internship", "internship", "science", 1, "draft", 52, "Offers supervised experience with routine lab preparation, safe procedures, and research records."],
  ["Digital Design Internship", "internship", "arts-and-design", 4, "draft", 44, "Contributes accessible visual assets and prototypes under the guidance of a design mentor."],
  ["Education Program Internship", "internship", "education", 3, "closed", -14, "Supports lesson preparation, learning activities, and feedback collection for a community program."],
  ["Product Operations Internship", "internship", "business", 4, "closed", -8, "Gives a student experience with product documentation, team coordination, and release checklists."],
  ["Graduate Data Fellowship", "scholarship", "information-technology", 0, "archived", -40, "A completed sample award for graduate research using data to improve community services."],
];

function assertSafeToReset() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Refusing to reset data unless NODE_ENV=development.");
  }
  if (process.env.CONFIRM_DEMO_RESET !== "YES") {
    throw new Error(
      "Refusing to reset data; set CONFIRM_DEMO_RESET=YES to confirm.",
    );
  }
}

function deadlineFromToday(dayOffset) {
  const date = new Date();
  date.setUTCHours(23, 59, 59, 0);
  date.setUTCDate(date.getUTCDate() + dayOffset);
  return date;
}

function accountUser(fullName, email, passwordHash, role, profile = {}) {
  return {
    id: randomUUID(),
    fullName,
    email,
    passwordHash,
    role,
    status: "active",
    ...profile,
  };
}

async function resetDevelopmentData() {
  assertSafeToReset();

  const adminInput = validateRegistration({
    fullName: process.env.ADMIN_FULL_NAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  if (
    opportunitySpecs.length !== 30 ||
    students.length !== 14 ||
    organizations.length !== 5
  ) {
    throw new Error(
      "The development dataset must contain 14 students, 5 organizations, and 30 opportunities.",
    );
  }

  const {
    User,
    Category,
    Opportunity,
    Organization,
    Favorite,
    Application,
    AdminAuditLog,
  } = initializeModels(sequelize);
  const adminPasswordHash = await bcrypt.hash(adminInput.password, BCRYPT_ROUNDS);
  const demoPassword =
    process.env.DEMO_ACCOUNT_PASSWORD || randomBytes(32).toString("hex");
  validateRegistration({
    fullName: "Demo Account",
    email: "demo@example.test",
    password: demoPassword,
  });
  const demoPasswordHash = await bcrypt.hash(demoPassword, BCRYPT_ROUNDS);

  await sequelize.authenticate();
  try {
    const tableNames = await sequelize.getQueryInterface().showAllTables();
    const tables = new Set(
      tableNames.map((table) =>
        typeof table === "string" ? table : table.tableName,
      ),
    );
    const requiredTables = [
      "admin_audit_logs",
      "applications",
      "categories",
      "favorites",
      "opportunities",
      "organizations",
      "users",
    ];
    const missingTables = requiredTables.filter((table) => !tables.has(table));
    if (missingTables.length > 0) {
      throw new Error(
        `Required tables are missing; run database migrations first: ${missingTables.join(", ")}`,
      );
    }

    const transaction = await sequelize.transaction();
    try {
      await AdminAuditLog.destroy({ where: {}, transaction });
      await Application.destroy({ where: {}, transaction });
      await Favorite.destroy({ where: {}, transaction });
      await Opportunity.destroy({ where: {}, transaction });
      await Organization.destroy({ where: {}, transaction });
      await User.destroy({ where: {}, transaction });
      await Category.destroy({ where: {}, transaction });

      await Category.bulkCreate(categories, { transaction, validate: true });

      const categoryIds = new Map(
        (await Category.findAll({ transaction })).map((category) => [
          category.slug,
          category.id,
        ]),
      );
      await User.create(
        accountUser(
          adminInput.fullName,
          adminInput.email,
          adminPasswordHash,
          "admin",
        ),
        { transaction },
      );

      const organizationProfiles = [];
      for (const organization of organizations) {
        const user = await User.create(
          accountUser(
            `${organization.name} Account`,
            organization.email,
            demoPasswordHash,
            "organization",
          ),
          { transaction },
        );
        const profile = await Organization.create(
          {
            userId: user.id,
            name: organization.name,
            description: `${organization.description} This fictional profile is included for development demonstrations.`,
            contactEmail: organization.contactEmail,
            contactPhone: organization.phone,
            website: organization.website,
          },
          { transaction },
        );
        organizationProfiles.push(profile);
      }

      const studentUsers = [];
      for (const [index, student] of students.entries()) {
        const [fullName, location, institution, program, studyLevel, gpa] = student;
        const month = String((index % 12) + 1).padStart(2, "0");
        const day = String(((index * 3) % 27) + 1).padStart(2, "0");
        const user = await User.create(
          accountUser(
            fullName,
            `student${String(index + 1).padStart(2, "0")}@example.test`,
            demoPasswordHash,
            "student",
            {
              phone: `+855 12 555 ${String(2000 + index).slice(-4)}`,
              dateOfBirth: `200${index % 5}-${month}-${day}`,
              location,
              institution,
              program,
              studyLevel,
              graduationYear: new Date().getFullYear() + (index % 3) + 1,
              gpa,
              bio: `Fictional student profile for development demonstrations. Interested in ${program.toLowerCase()} and community-focused learning.`,
            },
          ),
          { transaction },
        );
        studentUsers.push(user);
      }

      const opportunityRecords = [];
      const featuredCounts = { scholarship: 0, internship: 0 };
      for (const spec of opportunitySpecs) {
        const [
          title,
          type,
          categorySlug,
          organizationIndex,
          status,
          deadlineOffset,
          summary,
        ] = spec;
        const organization = organizationProfiles[organizationIndex];
        const scholarship = type === "scholarship";
        const requirements = scholarship
          ? [
              "Current proof of enrollment from an accredited institution",
              "Recent academic transcript",
              "Personal statement describing academic goals",
            ]
          : [
              "Current resume or curriculum vitae",
              "Short cover letter explaining relevant interests",
              "Availability for the stated placement period",
            ];
        const benefits = scholarship
          ? [
              "Financial support toward eligible education expenses",
              "Program updates and learning resources",
            ]
          : [
              "Supervised, mentor-led practical experience",
              "Professional development and feedback",
            ];
        const isFeatured =
            status === "published" && featuredCounts[type] < 4;
        if (status === "published") {
            featuredCounts[type] += 1;
        }
        const opportunity = await Opportunity.create(
          {
            title,
            type,
            categoryId: categoryIds.get(categorySlug),
            organizationId: organization.id,
            organization: organization.name,
            description: `${summary}\n\nFictional sample listing for development and demonstration; this is not a real offer.`,
            eligibility: scholarship
              ? "Applicants should be currently enrolled in a relevant undergraduate program, meet the stated academic requirements, and be able to provide supporting documents."
              : "Applicants should be current students or recent graduates in a relevant field and available for a supervised placement. No prior professional experience is required.",
            requirements,
            benefits,
            deadline: deadlineFromToday(deadlineOffset),
            status,
            isFeatured,
          },
          { transaction },
        );
        opportunityRecords.push(opportunity);
      }

      const publishedOpportunities = opportunityRecords.filter(
        (opportunity) => opportunity.status === "published",
      );
      const applicationStatuses = [
        "submitted",
        "under_review",
        "approved",
        "rejected",
      ];
      let applicationCount = 0;
      let favoriteCount = 0;

      for (const [studentIndex, student] of studentUsers.entries()) {
        for (
          let applicationIndex = 0;
          applicationIndex < 2;
          applicationIndex += 1
        ) {
          const opportunity =
            publishedOpportunities[
              (studentIndex * 2 + applicationIndex * 5) %
                publishedOpportunities.length
            ];
          const status =
            applicationStatuses[
              (studentIndex + applicationIndex) % applicationStatuses.length
            ];
          const submittedAt = new Date();
          submittedAt.setUTCDate(
            submittedAt.getUTCDate() - studentIndex - applicationIndex - 1,
          );
          await Application.create(
            {
              userId: student.id,
              opportunityId: opportunity.id,
              personalStatement: `Synthetic sample application from ${student.fullName} for development demonstrations. The applicant is interested in ${opportunity.title.toLowerCase()} and its learning outcomes.`,
              decisionReason:
                status === "rejected"
                  ? "Sample decision for development demonstrations."
                  : null,
              status,
              submittedAt,
            },
            { transaction },
          );
          applicationCount += 1;
        }

        for (let favoriteIndex = 0; favoriteIndex < 3; favoriteIndex += 1) {
          const opportunity =
            opportunityRecords[
              (studentIndex * 2 + favoriteIndex * 7) %
                opportunityRecords.length
            ];
          await Favorite.create(
            { userId: student.id, opportunityId: opportunity.id },
            { transaction },
          );
          favoriteCount += 1;
        }
      }

      await transaction.commit();
      console.log(
        `Development data reset complete: 20 users (1 admin, 5 organizations, 14 students), 5 organization profiles, 10 categories, 30 opportunities (${publishedOpportunities.length} published), ${applicationCount} applications, and ${favoriteCount} favorites.`,
      );
      console.log(
        process.env.DEMO_ACCOUNT_PASSWORD
          ? "Demo accounts use the configured DEMO_ACCOUNT_PASSWORD."
          : "Demo student and organization accounts have randomized, non-loginable passwords.",
      );
      console.log("Administrator account recreated from configured environment values.");
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } finally {
    await sequelize.close();
  }
}

resetDevelopmentData().catch((error) => {
  console.error(
    "Development data reset failed:",
    error.publicMessage || error.message || "Review the database configuration.",
  );
  process.exitCode = 1;
});
