"use strict";

const demoOpportunityIds = [
  "4e2f0180-0ca1-4f4f-9f8b-000000000001",
  "4e2f0180-0ca1-4f4f-9f8b-000000000002",
];

function isDevelopmentEnvironment() {
  const envArgumentIndex = process.argv.indexOf("--env");
  const inlineEnvArgument = process.argv.find((argument) =>
    argument.startsWith("--env="),
  );
  const cliEnvironment =
    (envArgumentIndex >= 0 ? process.argv[envArgumentIndex + 1] : undefined) ||
    (inlineEnvArgument ? inlineEnvArgument.slice("--env=".length) : undefined);

  return (cliEnvironment || process.env.NODE_ENV || "development") === "development";
}

module.exports = {
  async up(queryInterface) {
    if (!isDevelopmentEnvironment()) {
      return;
    }

    const now = new Date();
    const deadline = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    const opportunities = [
      {
        id: demoOpportunityIds[0],
        title: "DEMO: Student Support Scholarship",
        type: "scholarship",
        categoryId: "2f1e9a80-2b47-4c9e-8e33-28b3010d0004",
        organization: "Scholarship Portal Development Demo",
        description:
          "Development sample content to verify the scholarship listing and detail pages. This is not a real funding offer.",
        eligibility:
          "Development sample only. Replace with approved eligibility details before production.",
        requirements: JSON.stringify([
          "Sample proof of enrollment",
          "Sample academic transcript",
        ]),
        benefits: JSON.stringify(["Sample education support"]),
        deadline,
        status: "published",
        isFeatured: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: demoOpportunityIds[1],
        title: "DEMO: Student Internship Placement",
        type: "internship",
        categoryId: "2f1e9a80-2b47-4c9e-8e33-28b3010d0001",
        organization: "Scholarship Portal Development Demo",
        description:
          "Development sample content to verify the internship listing and detail pages. This is not a real job offer.",
        eligibility:
          "Development sample only. Replace with approved eligibility details before production.",
        requirements: JSON.stringify(["Sample resume", "Sample cover letter"]),
        benefits: JSON.stringify(["Sample practical experience"]),
        deadline,
        status: "published",
        isFeatured: true,
        createdAt: now,
        updatedAt: now,
      },
    ];

    await queryInterface.bulkInsert("opportunities", opportunities, {
      ignoreDuplicates: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("opportunities", {
      id: { [Sequelize.Op.in]: demoOpportunityIds },
    });
  },
};
