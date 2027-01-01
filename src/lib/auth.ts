import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import * as schema from "@/lib/schema";
import { db } from "@/lib/db";
import { sendAuthEmail } from "@/lib/email";
import { ac, userRole, managerRole, adminRole, superadminRole } from "@/lib/permissions";

const enabled = (id?: string, secret?: string) => Boolean(id && secret);

export const auth = betterAuth({
  appName: "Auth Starter",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    sendResetPassword: async ({ user, url }) => sendAuthEmail({ to: user.email, subject: "Reset your password", url, heading: "Reset your password" })
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => sendAuthEmail({ to: user.email, subject: "Verify your email", url, heading: "Verify your email address" })
  },
  socialProviders: {
    ...(enabled(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET) ? { google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! } } : {}),
    ...(enabled(process.env.GITHUB_CLIENT_ID, process.env.GITHUB_CLIENT_SECRET) ? { github: { clientId: process.env.GITHUB_CLIENT_ID!, clientSecret: process.env.GITHUB_CLIENT_SECRET! } } : {}),
    ...(enabled(process.env.FACEBOOK_CLIENT_ID, process.env.FACEBOOK_CLIENT_SECRET) ? { facebook: { clientId: process.env.FACEBOOK_CLIENT_ID!, clientSecret: process.env.FACEBOOK_CLIENT_SECRET! } } : {}),
    ...(enabled(process.env.LINKEDIN_CLIENT_ID, process.env.LINKEDIN_CLIENT_SECRET) ? { linkedin: { clientId: process.env.LINKEDIN_CLIENT_ID!, clientSecret: process.env.LINKEDIN_CLIENT_SECRET! } } : {}),
    ...(enabled(process.env.X_CLIENT_ID, process.env.X_CLIENT_SECRET) ? { twitter: { clientId: process.env.X_CLIENT_ID!, clientSecret: process.env.X_CLIENT_SECRET! } } : {})
  },
  plugins: [admin({ ac, defaultRole: "user", adminRoles: ["admin", "superadmin"], roles: { user: userRole, manager: managerRole, admin: adminRole, superadmin: superadminRole } })],
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  trustedOrigins: [process.env.BETTER_AUTH_URL || "http://localhost:3000"]
});
