import assert from "node:assert/strict";
import express from "express";
import { Op } from "sequelize";
import { after, before, test } from "node:test";
import guestRouter from "../src/routes/guest.routes.js";
import errorHandler from "../src/middlewares/errorHandler.js";

const now = Date.now();
const educationCategoryId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0004";
const technologyCategoryId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0001";
const businessCategoryId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0003";
const categories = [
  {
    id: technologyCategoryId,
    name: "Information Technology",
    slug: "information-technology",
    isActive: true,
  },
  {
    id: educationCategoryId,
    name: "Education",
    slug: "education",
    isActive: true,
  },
  {
    id: businessCategoryId,
    name: "Business",
    slug: "business",
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0002",
    name: "Inactive Category",
    slug: "inactive-category",
    isActive: false,
  },
];
const opportunities = [
  {
    id: "featured-scholarship",
    title: "Featured Scholarship",
    type: "scholarship",
    categoryId: educationCategoryId,
    organization: "Education Fund",
    description: "Scholarship description",
    eligibility: "Enrolled students",
    requirements: ["Academic transcript"],
    benefits: ["Tuition support"],
    deadline: new Date(now + 86_400_000),
    status: "published",
    isFeatured: true,
  },
  {
    id: "featured-internship",
    title: "Featured Internship",
    type: "internship",
    categoryId: technologyCategoryId,
    organization: "Research Center",
    description: "Internship description",
    eligibility: "Current students",
    requirements: ["Resume"],
    benefits: ["Practical experience"],
    deadline: new Date(now + 172_800_000),
    status: "published",
    isFeatured: true,
  },
  {
    id: "expired-featured",
    title: "Expired Opportunity",
    type: "scholarship",
    categoryId: educationCategoryId,
    organization: "Education Fund",
    description: "Expired",
    deadline: new Date(now - 86_400_000),
    status: "published",
    isFeatured: true,
  },
  {
    id: "draft-featured",
    title: "Draft Opportunity",
    type: "internship",
    categoryId: technologyCategoryId,
    organization: "Research Center",
    description: "Not public",
    deadline: new Date(now + 86_400_000),
    status: "draft",
    isFeatured: true,
  },
  {
    id: "closed",
    title: "Closed Opportunity",
    type: "scholarship",
    categoryId: educationCategoryId,
    organization: "Education Fund",
    description: "Closed",
    deadline: new Date(now + 86_400_000),
    status: "closed",
    isFeatured: false,
  },
  {
    id: "archived",
    title: "Archived Opportunity",
    type: "internship",
    categoryId: technologyCategoryId,
    organization: "Research Center",
    description: "Archived",
    deadline: new Date(now + 86_400_000),
    status: "archived",
    isFeatured: false,
  },
  {
    id: "not-featured",
    title: "Regular Opportunity",
    type: "scholarship",
    categoryId: businessCategoryId,
    organization: "Education Fund",
    description: "Not featured",
    deadline: new Date(now + 86_400_000),
    status: "published",
    isFeatured: false,
  },
  {
    id: "community-scholarship",
    title: "Community Scholarship",
    type: "scholarship",
    categoryId: educationCategoryId,
    organization: "Community Fund",
    description: "Scholarship for community members.",
    deadline: new Date(now + 259_200_000),
    status: "published",
    isFeatured: false,
  },
  {
    id: "data-internship",
    title: "Data Internship",
    type: "internship",
    categoryId: technologyCategoryId,
    organization: "Data Lab",
    description: "Data analysis placement.",
    deadline: new Date(now + 345_600_000),
    status: "published",
    isFeatured: false,
  },
];

let server;
let baseUrl;
let capturedQuery;
let capturedBrowseQuery;
let capturedDetailQuery;

const Opportunity = {
  async findAll(query) {
    capturedQuery = query;
    const deadlineOperator = Reflect.ownKeys(query.where.deadline)[0];
    const currentTime = query.where.deadline[deadlineOperator];
  const otherConditions = Object.entries(query.where).filter(
    ([field]) => field !== "deadline",
  );
  return opportunities
    .filter(
      (opportunity) =>
        otherConditions.every(
          ([field, value]) => opportunity[field] === value,
        ) &&
        deadlineOperator === Op.gte &&
        opportunity.deadline >= currentTime,
    )
    .sort(
      (left, right) =>
        left.deadline - right.deadline || left.id.localeCompare(right.id),
    );
  },
  async findAndCountAll(query) {
    capturedBrowseQuery = query;
    const deadlineOperator = Reflect.ownKeys(query.where.deadline)[0];
    const currentTime = query.where.deadline[deadlineOperator];
    const likeConditions = query.where[Op.or] || [];
    const keyword = likeConditions.length
      ? likeConditions[0].title[Op.like].slice(1, -1).toLowerCase()
      : "";
    const matching = opportunities
      .filter((opportunity) => {
        const category = categories.find(
          (item) =>
            item.id === opportunity.categoryId &&
            item.isActive === query.include[0].where.isActive,
        );
        const matchesKeyword =
          !keyword ||
          [opportunity.title, opportunity.organization, opportunity.description]
            .some((value) => value.toLowerCase().includes(keyword));

        return (
          category &&
          opportunity.status === query.where.status &&
          deadlineOperator === Op.gte &&
          opportunity.deadline >= currentTime &&
          (!query.where.type || opportunity.type === query.where.type) &&
          (!query.where.categoryId ||
            opportunity.categoryId === query.where.categoryId) &&
          matchesKeyword
        );
      })
      .sort(
        (left, right) =>
          left.deadline - right.deadline || left.id.localeCompare(right.id),
      );

    return {
      count: matching.length,
      rows: matching.map((opportunity) => ({
        ...opportunity,
        category: categories.find(
          (category) => category.id === opportunity.categoryId,
        ),
      })),
    };
  },
  async findOne(query) {
    capturedDetailQuery = query;
    const deadlineOperator = Reflect.ownKeys(query.where.deadline)[0];
    const currentTime = query.where.deadline[deadlineOperator];

    return (
      opportunities.find(
        (opportunity) =>
          opportunity.id === query.where.id &&
          opportunity.status === query.where.status &&
          deadlineOperator === Op.gte &&
          opportunity.deadline >= currentTime,
      ) || null
    );
  },
};
const Category = {
  async findAll(query) {
    return categories
      .filter((category) => category.isActive === query.where.isActive)
      .sort((left, right) => left.name.localeCompare(right.name));
  },
};

before(async () => {
  const app = express();
  app.locals.models = { Opportunity, Category };
  app.use("/api/guest", guestRouter);
  app.use(errorHandler);

  server = await new Promise((resolve) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("featured endpoint returns only published, featured, non-expired opportunities", async () => {
  const response = await fetch(`${baseUrl}/api/guest/featured`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(data.scholarships.map(({ id }) => id), ["featured-scholarship"]);
  assert.deepEqual(data.internships.map(({ id }) => id), ["featured-internship"]);
  assert.equal("isFeatured" in data.scholarships[0], false);
  assert.equal(capturedQuery.where.isFeatured, true);
  assert.equal(capturedQuery.where.status, "published");
  assert.equal(Reflect.ownKeys(capturedQuery.where.deadline)[0], Op.gte);
});

test("browse endpoint returns all public opportunities in one response", async () => {
  const response = await fetch(`${baseUrl}/api/guest/opportunities`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(
    data.opportunities.map(({ id }) => id),
    [
      "featured-scholarship",
      "not-featured",
      "featured-internship",
      "community-scholarship",
      "data-internship",
    ],
  );
  assert.deepEqual(data.pagination, {
    page: 1,
    pageSize: 5,
    totalItems: 5,
    totalPages: 1,
  });
  assert.equal(capturedBrowseQuery.where.status, "published");
  assert.equal("isFeatured" in capturedBrowseQuery.where, false);
  assert.equal(Reflect.ownKeys(capturedBrowseQuery.where.deadline)[0], Op.gte);
  assert.equal("limit" in capturedBrowseQuery, false);
  assert.equal("offset" in capturedBrowseQuery, false);
  assert.equal(capturedBrowseQuery.include[0].as, "category");
  assert.deepEqual(data.opportunities[0].category, {
    id: educationCategoryId,
    name: "Education",
    slug: "education",
  });
});

test("browse endpoint filters by keyword, type, category, and status", async () => {
  const searchParams = new URLSearchParams({
    search: "RESEARCH",
    type: "internship",
    categoryId: technologyCategoryId,
    status: "published",
  });
  const response = await fetch(
    `${baseUrl}/api/guest/opportunities?${searchParams}`,
  );
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(
    data.opportunities.map(({ id }) => id),
    ["featured-internship"],
  );
  assert.equal(capturedBrowseQuery.where.type, "internship");
  assert.equal(capturedBrowseQuery.where.categoryId, technologyCategoryId);
  assert.equal(capturedBrowseQuery.where.status, "published");
  assert.equal(capturedBrowseQuery.where[Op.or].length, 3);
});

test("browse endpoint rejects page requests beyond the full result set", async () => {
  const response = await fetch(
    `${baseUrl}/api/guest/opportunities?page=2`,
  );
  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.code, "INVALID_QUERY");
});

test("browse endpoint rejects invalid filter values", async () => {
  const response = await fetch(
    `${baseUrl}/api/guest/opportunities?type=student&page=0`,
  );
  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.code, "INVALID_QUERY");
});

test("categories endpoint returns active categories from the database", async () => {
  const response = await fetch(`${baseUrl}/api/guest/categories`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(
    data.categories.map(({ name }) => name),
    ["Business", "Education", "Information Technology"],
  );
  assert.equal(data.categories.some(({ slug }) => slug === "inactive-category"), false);
});

test("opportunity detail endpoint returns public application details", async () => {
  const response = await fetch(
    `${baseUrl}/api/guest/opportunities/featured-scholarship`,
  );
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(data.opportunity.requirements, ["Academic transcript"]);
  assert.deepEqual(data.opportunity.benefits, ["Tuition support"]);
  assert.equal(data.opportunity.eligibility, "Enrolled students");
  assert.equal(capturedDetailQuery.where.id, "featured-scholarship");
  assert.equal(capturedDetailQuery.where.status, "published");
  assert.equal(Reflect.ownKeys(capturedDetailQuery.where.deadline)[0], Op.gte);
});

test("opportunity detail endpoint hides unpublished opportunities", async () => {
  const response = await fetch(
    `${baseUrl}/api/guest/opportunities/draft-featured`,
  );
  const data = await response.json();

  assert.equal(response.status, 404);
  assert.equal(data.code, "OPPORTUNITY_NOT_FOUND");
});

test("contact endpoint returns the confirmed public email configuration", async () => {
  const response = await fetch(`${baseUrl}/api/guest/contact`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(data.contact, { email: "sreyounchanny1@gmil.com" });
  assert.match(data.contact.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
});
