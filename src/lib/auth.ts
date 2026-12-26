import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("MONGODB_URI is missing");
}

const globalForMongo = globalThis as unknown as {
  _betterAuthMongoClient?: MongoClient;
  _betterAuthMongoDb?: ReturnType<MongoClient["db"]>;
};

const client = globalForMongo._betterAuthMongoClient ?? new MongoClient(mongoUri);
if (!globalForMongo._betterAuthMongoClient) {
  globalForMongo._betterAuthMongoClient = client;
}

const db = globalForMongo._betterAuthMongoDb ?? client.db();
if (!globalForMongo._betterAuthMongoDb) {
  globalForMongo._betterAuthMongoDb = db;
}

export type UserRole = "user" | "seller" | "admin";

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.BETTER_AUTH_URL,
  ].filter(Boolean) as string[],

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false, // do not allow client to set role
      },
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },
    },
  },

  // Ensure social (Google) first-time users get default buyer/user role.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          return {
            data: {
              ...user,
              role: (user as { role?: string }).role || "user", // default buyer role
              sellerStatus: (user as { sellerStatus?: string }).sellerStatus || "none",
            },
          };
        },
      },
    },
  },

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
});
