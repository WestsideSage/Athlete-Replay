// drizzle.config.ts
import type { Config } from "drizzle-kit";

export default {
  out: "./drizzle",
  dialect: "postgresql",
  schema: "./src/db/schema",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} satisfies Config;
