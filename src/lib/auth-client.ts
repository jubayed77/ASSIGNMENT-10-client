// lib/auth-client.ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL,
});

export const { signIn, signUp, signOut, useSession } = authClient;

export const signInWithGoogle = () =>
  authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });

// export const signInWithGithub = () =>
//   authClient.signIn.social({ provider: "github", callbackURL: "/dashboard" });