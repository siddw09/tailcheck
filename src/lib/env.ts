import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"], {
      error: "NODE_ENV must be development, test, or production",
    })
    .default("development"),
  MONGODB_URI: z
    .string({ error: "MONGODB_URI is required" })
    .min(1, { error: "MONGODB_URI cannot be empty" }),
  PORT: z.string().optional().default("3000"),
  NEXT_PUBLIC_APP_URL: z.string().optional().default("http://localhost:3000"),
  UPSTREAM_TIMEOUT_MS: z.coerce
    .number({ error: "UPSTREAM_TIMEOUT_MS must be a number" })
    .int()
    .positive()
    .optional()
    .default(5000),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(
  raw: Record<string, string | undefined> = process.env
): Env {
  const result = envSchema.safeParse({
    NODE_ENV: raw.NODE_ENV,
    MONGODB_URI: raw.MONGODB_URI,
    PORT: raw.PORT,
    NEXT_PUBLIC_APP_URL: raw.NEXT_PUBLIC_APP_URL,
    UPSTREAM_TIMEOUT_MS: raw.UPSTREAM_TIMEOUT_MS,
  });

  if (!result.success) {
    if (raw.NODE_ENV === "test") {
      return {
        NODE_ENV: "test",
        MONGODB_URI:
          raw.MONGODB_URI || "mongodb://127.0.0.1:27017/tailcheck_test",
        PORT: raw.PORT || "3000",
        NEXT_PUBLIC_APP_URL: raw.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        UPSTREAM_TIMEOUT_MS: 5000,
      };
    }
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${issues}`);
  }

  return result.data;
}

export const env = parseEnv();
