import { describe, it, expect } from "vitest";
import { envSchema } from "./env";

describe("env validation (Zod 4.6.7)", () => {
  it("successfully parses valid environment variables", () => {
    const valid = {
      NODE_ENV: "production",
      MONGODB_URI: "mongodb://user:pass@localhost:27017/tailcheck",
      PORT: "8080",
    };
    const result = envSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.NODE_ENV).toBe("production");
      expect(result.data.MONGODB_URI).toBe("mongodb://user:pass@localhost:27017/tailcheck");
      expect(result.data.PORT).toBe("8080");
    }
  });

  it("applies default values for NODE_ENV and PORT", () => {
    const minimal = {
      MONGODB_URI: "mongodb://localhost:27017/tailcheck",
    };
    const result = envSchema.safeParse(minimal);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.NODE_ENV).toBe("development");
      expect(result.data.PORT).toBe("3000");
    }
  });

  it("fails with custom error when MONGODB_URI is missing", () => {
    const invalid = {
      NODE_ENV: "development",
    };
    const result = envSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes("MONGODB_URI"));
      expect(issue).toBeDefined();
      expect(issue?.message).toBe("MONGODB_URI is required");
    }
  });

  it("fails with custom error when MONGODB_URI is empty", () => {
    const invalid = {
      MONGODB_URI: "",
    };
    const result = envSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes("MONGODB_URI"));
      expect(issue).toBeDefined();
      expect(issue?.message).toBe("MONGODB_URI cannot be empty");
    }
  });

  it("rejects invalid NODE_ENV values", () => {
    const invalid = {
      NODE_ENV: "staging",
      MONGODB_URI: "mongodb://localhost:27017/tailcheck",
    };
    const result = envSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });
});
