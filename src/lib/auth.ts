/**
 * NextAuth v4 configuration.
 *
 * Flow
 * ----
 * 1. User signs in via Google / Apple.
 * 2. The `jwt` callback fires with the raw OAuth `account`.
 * 3. We upsert the user directly in PostgreSQL via Prisma (no separate backend
 *    call needed — Next.js is now the API layer for auth).
 * 4. The user's DB id and Google access_token are stored in the NextAuth JWT so
 *    that server-side API routes can authenticate without re-querying the DB on
 *    every request.
 */
import type { NextAuthOptions } from "next-auth";
import AppleProvider from "next-auth/providers/apple";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          scope:
            "openid email profile https://www.googleapis.com/auth/contacts.readonly",
        },
      },
    }),
    AppleProvider({
      clientId: process.env.APPLE_CLIENT_ID ?? "",
      clientSecret: process.env.APPLE_CLIENT_SECRET ?? "",
    }),
  ],

  callbacks: {
    async jwt({ token, account, profile }) {
      // `account` is only present on the first sign-in callback
      if (account) {
        token.provider = account.provider;
        token.idToken = account.id_token;

        // Upsert user in the database
        try {
          const email = (profile as { email?: string })?.email ?? "";
          const name = (profile as { name?: string })?.name ?? null;
          const avatarUrl =
            (profile as { picture?: string; image?: string })?.picture ??
            (profile as { image?: string })?.image ??
            null;
          const oauthSub = account.providerAccountId;

          const user = await prisma.users.upsert({
            where: {
              oauth_provider_oauth_sub: {
                oauth_provider: account.provider,
                oauth_sub: oauthSub,
              },
            },
            update: { name, avatar_url: avatarUrl },
            create: {
              id: crypto.randomUUID(),
              email,
              name,
              avatar_url: avatarUrl,
              oauth_provider: account.provider,
              oauth_sub: oauthSub,
            },
          });

          token.userId = user.id;

          // Persist the Google access token so the Contacts route can use it
          if (account.access_token) {
            await prisma.oauth_tokens.upsert({
              where: { user_id: user.id },
              update: {
                access_token: account.access_token,
                refresh_token: account.refresh_token ?? null,
                scopes: account.scope?.split(" ") ?? [],
                updated_at: new Date(),
              },
              create: {
                user_id: user.id,
                provider: account.provider,
                access_token: account.access_token,
                refresh_token: account.refresh_token ?? null,
                scopes: account.scope?.split(" ") ?? [],
              },
            });
          }
        } catch (err) {
          console.error("[auth] DB upsert failed:", err);
          token.error = "db_upsert_failed";
        }
      }
      return token;
    },

    async session({ session, token }) {
      session.userId = token.userId as string | undefined;
      session.provider = token.provider as string | undefined;
      session.idToken = token.idToken as string | undefined;
      if (token.error) session.error = token.error as string;
      return session;
    },
  },

  pages: {
    signIn: "/sign-in",
  },
};
