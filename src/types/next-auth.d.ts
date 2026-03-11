import NextAuth from "next-auth";
import type { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    /** DB UUID for the authenticated user */
    userId?: string;
    /** Raw provider id_token (Google / Apple) */
    idToken?: string;
    /** "google" | "apple" */
    provider?: string;
    /** Set when an auth step fails — inspect on the client to show an error */
    error?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    idToken?: string;
    provider?: string;
    error?: string;
  }
}
