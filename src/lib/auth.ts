import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { APP_NAME } from "@/lib/brand";
import { sendEmail } from "@/lib/email";
import { handleAccountDeletion } from "@/lib/data/account";

// Railway exposes the public hostname; fall back to it when no URL is set.
const baseURL =
  process.env.BETTER_AUTH_URL ??
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : "http://localhost:3000");

export const auth = betterAuth({
  appName: APP_NAME,
  baseURL,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      // Not awaited: response time must not reveal whether the email exists.
      void sendEmail({
        to: user.email,
        subject: `Reset your ${APP_NAME} password`,
        text: `Hi ${user.name},\n\nUse this link to choose a new password:\n${url}\n\nThe link expires in one hour. If you did not ask for this, you can ignore this email.`,
        html: `<p>Hi ${escapeHtml(user.name)},</p><p><a href="${url}">Choose a new password</a></p><p>The link expires in one hour. If you did not ask for this, you can ignore this email.</p>`,
      });
    },
  },
  user: {
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        await handleAccountDeletion(user.id);
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: process.env.NODE_ENV === "production" && process.env.DISABLE_RATE_LIMIT !== "1",
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 8 },
      "/sign-up/email": { window: 60, max: 5 },
      "/request-password-reset": { window: 300, max: 3 },
    },
  },
  plugins: [nextCookies()],
});

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}
