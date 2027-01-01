import { prisma } from "../config/prisma.js";
import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import type {
  ChangePasswordInput,
  LoginInput,
  MagicLinkRequestInput,
  MagicLinkVerifyInput,
  RegisterInput,
} from "../schemas/auth.schema.js";
import { ConflictError, UnauthorizedError } from "../utils/errors.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/tokens.js";

// Precomputed bcrypt hash used when an email is not found so login timing stays consistent.
const DUMMY_PASSWORD_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO6v7kS0aQf8N1sR4J5k7v8y6l9p2q3rK";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
  profile: {
    select: {
      id: true,
      username: true,
      headline: true,
      bio: true,
      location: true,
      avatar: true,
      resumeUrl: true,
      portfolio: {
        select: {
          id: true,
          slug: true,
          theme: true,
          isPublished: true,
        },
      },
    },
  },
} as const;

export const registerUser = async (input: RegisterInput) => {
  const existingEmail = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existingEmail) {
    throw new ConflictError("An account with this email already exists", "EMAIL_TAKEN");
  }

  const existingUsername = await prisma.profile.findUnique({
    where: { username: input.username },
    select: { id: true },
  });
  if (existingUsername) {
    throw new ConflictError("This username is already taken", "USERNAME_TAKEN");
  }

  const passwordHash = await hashPassword(input.password);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const profile = await tx.profile.create({
      data: {
        userId: user.id,
        username: input.username,
      },
      select: {
        id: true,
        username: true,
        headline: true,
        bio: true,
        location: true,
        avatar: true,
        resumeUrl: true,
      },
    });

    const portfolio = await tx.portfolio.create({
      data: {
        profileId: profile.id,
        slug: input.username,
        theme: "default",
        isPublished: false,
      },
      select: {
        id: true,
        slug: true,
        theme: true,
        isPublished: true,
      },
    });

    const accessToken = signAccessToken(user.id, user.email);
    const refresh = signRefreshToken(user.id);

    await tx.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refresh.tokenHash,
        expiresAt: refresh.expiresAt,
      },
    });

    return {
      user: {
        ...user,
        profile: {
          ...profile,
          portfolio,
        },
      },
      accessToken,
      refreshToken: refresh.token,
      refreshExpiresAt: refresh.expiresAt,
    };
  });
};

export const requestMagicLink = async (input: MagicLinkRequestInput): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true, name: true, email: true },
  });

  if (!user) {
    return;
  }

  await prisma.magicLinkToken.updateMany({
    where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() },
  });

  const rawToken = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(
    Date.now() + env.MAGIC_LINK_EXPIRES_MINUTES * 60 * 1000,
  );

  await prisma.magicLinkToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(rawToken),
      expiresAt,
    },
  });

  const verifyUrl = new URL(
    `/login/magic/${encodeURIComponent(rawToken)}`,
    env.PUBLIC_SITE_URL,
  ).toString();

  if (env.SMTP_HOST) {
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === "true",
      auth:
        env.SMTP_USER && env.SMTP_PASSWORD
          ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
          : undefined,
    });
    await transporter.sendMail({
      from: env.SMTP_FROM ?? "FolioVerse <no-reply@folioverse.dev>",
      to: user.email,
      subject: "Your FolioVerse sign-in link",
      text: `Hello ${user.name},\n\nSign in to FolioVerse with this link:\n${verifyUrl}\n\nThis link expires in ${env.MAGIC_LINK_EXPIRES_MINUTES} minutes and can be used once.`,
      html: `<p>Hello ${user.name},</p><p><a href="${verifyUrl}">Sign in to FolioVerse</a></p><p>This link expires in ${env.MAGIC_LINK_EXPIRES_MINUTES} minutes and can be used once.</p>`,
    });
  } else {
    console.info(`[magic-link] ${user.email}: ${verifyUrl}`);
  }
};

export const verifyMagicLink = async (input: MagicLinkVerifyInput) => {
  const tokenHash = hashToken(input.token);
  const magicLink = await prisma.magicLinkToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: publicUserSelect,
      },
    },
  });

  if (!magicLink || magicLink.usedAt !== null) {
    throw new UnauthorizedError("This sign-in link is invalid or has already been used", "INVALID_MAGIC_LINK");
  }
  if (magicLink.expiresAt <= new Date()) {
    throw new UnauthorizedError("This sign-in link has expired", "MAGIC_LINK_EXPIRED");
  }

  const accessToken = signAccessToken(magicLink.user.id, magicLink.user.email);
  const refresh = signRefreshToken(magicLink.user.id);

  await prisma.$transaction(async (tx) => {
    await tx.magicLinkToken.update({
      where: { id: magicLink.id },
      data: { usedAt: new Date() },
    });
    await tx.refreshToken.create({
      data: {
        userId: magicLink.user.id,
        tokenHash: refresh.tokenHash,
        expiresAt: refresh.expiresAt,
      },
    });
  });

  return {
    user: magicLink.user,
    accessToken,
    refreshToken: refresh.token,
    refreshExpiresAt: refresh.expiresAt,
  };
};

export const loginUser = async (input: LoginInput) => {
  const userRecord = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      ...publicUserSelect,
      passwordHash: true,
    },
  });

  if (!userRecord) {
    await verifyPassword(input.password, DUMMY_PASSWORD_HASH);
    throw new UnauthorizedError("Invalid email or password", "INVALID_CREDENTIALS");
  }

  const isPasswordValid = await verifyPassword(input.password, userRecord.passwordHash);
  if (!isPasswordValid) {
    throw new UnauthorizedError("Invalid email or password", "INVALID_CREDENTIALS");
  }

  const accessToken = signAccessToken(userRecord.id, userRecord.email);
  const refresh = signRefreshToken(userRecord.id);

  await prisma.refreshToken.create({
    data: {
      userId: userRecord.id,
      tokenHash: refresh.tokenHash,
      expiresAt: refresh.expiresAt,
    },
  });

  const { passwordHash: _passwordHash, ...user } = userRecord;

  return {
    user,
    accessToken,
    refreshToken: refresh.token,
    refreshExpiresAt: refresh.expiresAt,
  };
};

export const refreshSession = async (rawRefreshToken: string | undefined) => {
  if (!rawRefreshToken) {
    throw new UnauthorizedError("Refresh token is required", "REFRESH_TOKEN_MISSING");
  }

  verifyRefreshToken(rawRefreshToken);
  const tokenHash = hashToken(rawRefreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: publicUserSelect,
      },
    },
  });

  if (!storedToken) {
    throw new UnauthorizedError("Invalid refresh token", "INVALID_REFRESH_TOKEN");
  }

  if (storedToken.revokedAt !== null) {
    // Revoke every active session for this user if a previously rotated token is replayed.
    await prisma.refreshToken.updateMany({
      where: {
        userId: storedToken.userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
    throw new UnauthorizedError(
      "Refresh token has been revoked. Please log in again.",
      "REFRESH_TOKEN_REUSED",
    );
  }

  if (storedToken.expiresAt <= new Date()) {
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });
    throw new UnauthorizedError("Refresh token has expired", "REFRESH_TOKEN_EXPIRED");
  }

  return prisma.$transaction(async (tx) => {
    const now = new Date();
    await tx.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: now },
    });

    const accessToken = signAccessToken(storedToken.user.id, storedToken.user.email);
    const nextRefresh = signRefreshToken(storedToken.user.id);

    await tx.refreshToken.create({
      data: {
        userId: storedToken.user.id,
        tokenHash: nextRefresh.tokenHash,
        expiresAt: nextRefresh.expiresAt,
      },
    });

    return {
      user: storedToken.user,
      accessToken,
      refreshToken: nextRefresh.token,
      refreshExpiresAt: nextRefresh.expiresAt,
    };
  });
};

export const logoutUser = async (rawRefreshToken: string | undefined): Promise<void> => {
  if (!rawRefreshToken) {
    return;
  }

  const tokenHash = hashToken(rawRefreshToken);
  await prisma.refreshToken.updateMany({
    where: {
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};

export const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });

  if (!user) {
    throw new UnauthorizedError("User not found", "USER_NOT_FOUND");
  }

  return user;
};

export const changePassword = async (userId: string, input: ChangePasswordInput) => {
  const userRecord = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      passwordHash: true,
    },
  });

  if (!userRecord) {
    throw new UnauthorizedError("User not found", "USER_NOT_FOUND");
  }

  const isCurrentValid = await verifyPassword(input.currentPassword, userRecord.passwordHash);
  if (!isCurrentValid) {
    throw new UnauthorizedError("Current password is incorrect", "INVALID_CURRENT_PASSWORD");
  }

  const newPasswordHash = await hashPassword(input.newPassword);

  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userRecord.id },
      data: { passwordHash: newPasswordHash },
    });

    await tx.refreshToken.updateMany({
      where: {
        userId: userRecord.id,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    const accessToken = signAccessToken(userRecord.id, userRecord.email);
    const refresh = signRefreshToken(userRecord.id);

    await tx.refreshToken.create({
      data: {
        userId: userRecord.id,
        tokenHash: refresh.tokenHash,
        expiresAt: refresh.expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken: refresh.token,
      refreshExpiresAt: refresh.expiresAt,
    };
  });
};

const generateUniqueUsername = async (
  email: string,
  name: string,
): Promise<string> => {
  const localPart = email.split("@")[0] ?? name;
  let base = localPart
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .replace(/^[_-]+|[_-]+$/g, "")
    .slice(0, 22);

  if (base.length < 3) {
    base = `dev${crypto.randomBytes(3).toString("hex")}`;
  }

  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate =
      attempt === 0 ? base : `${base.slice(0, 22)}_${crypto.randomBytes(2).toString("hex")}`;

    const [takenProfile, takenPortfolio] = await Promise.all([
      prisma.profile.findUnique({ where: { username: candidate }, select: { id: true } }),
      prisma.portfolio.findUnique({ where: { slug: candidate }, select: { id: true } }),
    ]);

    if (!takenProfile && !takenPortfolio) {
      return candidate;
    }
  }

  return `user_${crypto.randomBytes(4).toString("hex")}`;
};

export interface GoogleProfileInput {
  email: string;
  name: string;
  picture?: string | undefined;
}

export const loginWithGoogleUser = async (profileInput: GoogleProfileInput) => {
  const normalizedEmail = profileInput.email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: publicUserSelect,
  });

  if (existingUser) {
    if (profileInput.picture && existingUser.profile && !existingUser.profile.avatar) {
      await prisma.profile.update({
        where: { id: existingUser.profile.id },
        data: { avatar: profileInput.picture },
      });
    }

    const accessToken = signAccessToken(existingUser.id, existingUser.email);
    const refresh = signRefreshToken(existingUser.id);

    await prisma.refreshToken.create({
      data: {
        userId: existingUser.id,
        tokenHash: refresh.tokenHash,
        expiresAt: refresh.expiresAt,
      },
    });

    return {
      user: existingUser,
      accessToken,
      refreshToken: refresh.token,
      refreshExpiresAt: refresh.expiresAt,
    };
  }

  const username = await generateUniqueUsername(normalizedEmail, profileInput.name);
  const randomPasswordHash = await hashPassword(crypto.randomBytes(32).toString("hex"));

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: profileInput.name.trim() || username,
        email: normalizedEmail,
        passwordHash: randomPasswordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const profile = await tx.profile.create({
      data: {
        userId: user.id,
        username,
        avatar: profileInput.picture ?? null,
      },
      select: {
        id: true,
        username: true,
        headline: true,
        bio: true,
        location: true,
        avatar: true,
        resumeUrl: true,
      },
    });

    const portfolio = await tx.portfolio.create({
      data: {
        profileId: profile.id,
        slug: username,
        theme: "default",
        isPublished: false,
      },
      select: {
        id: true,
        slug: true,
        theme: true,
        isPublished: true,
      },
    });

    const accessToken = signAccessToken(user.id, user.email);
    const refresh = signRefreshToken(user.id);

    await tx.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refresh.tokenHash,
        expiresAt: refresh.expiresAt,
      },
    });

    return {
      user: {
        ...user,
        profile: {
          ...profile,
          portfolio,
        },
      },
      accessToken,
      refreshToken: refresh.token,
      refreshExpiresAt: refresh.expiresAt,
    };
  });
};
