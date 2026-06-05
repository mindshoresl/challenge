import { describe, expect, it } from "vitest";

import {
  ApiError,
  errorResponse,
  invalidPayloadMessage,
  shouldReportError,
  unexpectedErrorMessage,
} from "../../src/shared/errors";

describe("error response", () => {
  it("keeps expected API errors public", () => {
    expect(errorResponse(new ApiError(404, "collection not found"))).toEqual({
      status: 404,
      body: { error: "collection not found" },
    });
  });

  it("does not expose internal error messages", () => {
    const response = errorResponse(
      new Error('Failed query: select "id", "email" from "users" params: user@example.com'),
    );

    expect(response).toEqual({
      status: 500,
      body: { error: unexpectedErrorMessage },
    });
  });

  it("uses a friendly validation message", () => {
    expect(errorResponse(new Error("invalid payload"), "VALIDATION")).toEqual({
      status: 400,
      body: { error: invalidPayloadMessage },
    });
  });

  it("reports only unexpected errors", () => {
    expect(shouldReportError(new ApiError(400, "bad input"))).toBe(false);
    expect(shouldReportError(new Error("invalid payload"), "VALIDATION")).toBe(false);
    expect(shouldReportError(new Error("database unavailable"))).toBe(true);
  });
});
