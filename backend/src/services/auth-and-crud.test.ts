import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { authenticate } from "../middleware/authenticate.js";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
} from "../schemas/auth.schema.js";
import { calculateProfileCompletion } from "./completion.service.js";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "../utils/errors.js";
import { assertRecordOwnership } from "../utils/ownership.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "../utils/tokens.js";
import { createEducationSchema } from "../validators/education.validator.js";
import { createExperienceSchema } from "../validators/experience.validator.js";
import {
  checkUsernameQuerySchema,
  updateProfileSchema,
} from "../validators/profile.validator.js";
import {
  createProjectSchema,
  listProjectsQuerySchema,
} from "../validators/project.validator.js";
import { createSkillSchema } from "../validators/skill.validator.js";
import { createSocialLinkSchema } from "../validators/social-link.validator.js";

describe("Authentication & Password Utilities", () => {
  it("normalizes registration input and rejects weak passwords", () => {
    const parsed = registerSchema.parse({
      name: "  Aayush Mittal  ",
      email: "  Aayush@Example.COM ",
      username: " AayushMittal ",
      password: "StrongPassword123",
    });

    assert.equal(parsed.name, "Aayush Mittal");
    assert.equal(parsed.email, "aayush@example.com");
    assert.equal(parsed.username, "aayushmittal");

    assert.throws(() =>
      registerSchema.parse({
        name: "Aayush",
        email: "aayush@example.com",
        username: "aayushmittal",
        password: "weak",
      }),
    );

    assert.throws(() =>
      changePasswordSchema.parse({
        currentPassword: "StrongPassword123",
        newPassword: "StrongPassword123",
      }),
    );
  });

  it("hashes and verifies passwords with bcryptjs", async () => {
    const hash = await hashPassword("StrongPassword123");
    assert.notEqual(hash, "StrongPassword123");
    assert.equal(await verifyPassword("StrongPassword123", hash), true);
    assert.equal(await verifyPassword("WrongPassword123", hash), false);
  });

  it("signs and verifies access and refresh tokens with strict type separation", () => {
    const access = signAccessToken("user_123", "aayush@example.com");
    const accessPayload = verifyAccessToken(access);
    assert.equal(accessPayload.sub, "user_123");
    assert.equal(accessPayload.type, "access");

    const refresh = signRefreshToken("user_123");
    const refreshPayload = verifyRefreshToken(refresh.token);
    assert.equal(refreshPayload.sub, "user_123");
    assert.equal(refreshPayload.type, "refresh");
    assert.equal(refresh.tokenHash, hashToken(refresh.token));

    assert.throws(() => verifyAccessToken(refresh.token), UnauthorizedError);
    assert.throws(() => verifyRefreshToken(access), UnauthorizedError);
  });

  it("authenticates via cookie or Bearer header and rejects missing tokens", () => {
    const token = signAccessToken("user_123", "aayush@example.com");

    const cookieReq = { cookies: { accessToken: token }, headers: {} } as never;
    let cookieCalled = false;
    authenticate(cookieReq, {} as never, () => {
      cookieCalled = true;
    });
    assert.equal(cookieCalled, true);

    const bearerReq = {
      cookies: {},
      headers: { authorization: `Bearer ${token}` },
    } as never;
    let bearerCalled = false;
    authenticate(bearerReq, {} as never, () => {
      bearerCalled = true;
    });
    assert.equal(bearerCalled, true);

    assert.throws(
      () =>
        authenticate({ cookies: {}, headers: {} } as never, {} as never, () => {}),
      UnauthorizedError,
    );
  });
});

describe("Profile, Completion & CRUD Validators", () => {
  it("validates profile, username check, and CRUD schemas", () => {
    assert.throws(() => updateProfileSchema.parse({}));
    assert.equal(
      checkUsernameQuerySchema.parse({ username: " Aayush_01 " }).username,
      "aayush_01",
    );
    assert.throws(() =>
      createProjectSchema.parse({ title: "Demo", liveUrl: "ftp://bad.url" }),
    );
    assert.deepEqual(
      listProjectsQuerySchema.parse({ page: "2", limit: "5", featured: "true" }),
      {
        page: 2,
        limit: 5,
        sortBy: "createdAt",
        sortOrder: "desc",
        featured: true,
      },
    );
    assert.throws(() =>
      createSkillSchema.parse({ name: "React", category: "Other", proficiency: 80 }),
    );
    assert.throws(() =>
      createEducationSchema.parse({
        institution: "IIT",
        degree: "BTech",
        field: "CS",
        startDate: "2024-01-01",
        endDate: "2023-01-01",
      }),
    );
    assert.throws(() =>
      createExperienceSchema.parse({
        company: "Acme",
        position: "Eng",
        startDate: "2024-01-01",
        endDate: "2025-01-01",
        current: true,
      }),
    );
    assert.throws(() =>
      createSocialLinkSchema.parse({ platform: "MySpace", url: "https://example.com" }),
    );
    assert.equal(
      loginSchema.parse({ email: " USER@Example.COM ", password: "pw" }).email,
      "user@example.com",
    );
  });

  it("calculates profile completion accurately", () => {
    const full = calculateProfileCompletion({
      name: "Aayush",
      username: "aayush",
      headline: "Engineer",
      bio: "Bio",
      avatar: "https://example.com/a.png",
      projectCount: 1,
      skillCount: 3,
      educationCount: 1,
      experienceCount: 1,
      socialLinkCount: 1,
    });
    assert.equal(full.completionPercentage, 100);
    assert.equal(full.missingSections.length, 0);

    const partial = calculateProfileCompletion({
      name: "Aayush",
      username: "aayush",
      headline: null,
      bio: "",
      avatar: null,
      projectCount: 0,
      skillCount: 2,
      educationCount: 1,
      experienceCount: 0,
      socialLinkCount: 1,
    });
    assert.equal(partial.completionPercentage, 35);
  });

  it("enforces record ownership", () => {
    assert.throws(() => assertRecordOwnership(null, "p1", "Project"), NotFoundError);
    assert.throws(
      () => assertRecordOwnership({ id: "r1", profileId: "p2" }, "p1", "Project"),
      ForbiddenError,
    );
    assert.deepEqual(
      assertRecordOwnership({ id: "r1", profileId: "p1" }, "p1", "Project"),
      { id: "r1", profileId: "p1" },
    );
  });
});
