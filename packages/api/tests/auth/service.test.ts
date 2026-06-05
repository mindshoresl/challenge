import bcrypt from "bcryptjs";
import { describe, expect, it } from "vitest";

describe("auth password hashing", () => {
  it("validates a password against its hash", async () => {
    const hash = await bcrypt.hash("correct horse battery staple", 12);
    await expect(bcrypt.compare("correct horse battery staple", hash)).resolves.toBe(true);
    await expect(bcrypt.compare("wrong password", hash)).resolves.toBe(false);
  });
});
