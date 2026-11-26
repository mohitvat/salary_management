// Tests for turning API errors into form errors.
import { describe, expect, it } from "vitest";
import { ApiError } from "../../src/services/apiClient";
import { fieldErrors } from "../../src/utils/formErrors";

describe("fieldErrors", () => {
  it("maps each API field error to a form field", () => {
    const err = new ApiError(422, "Bad", [
      { field: "salary.amount", message: "Too low." },
      { field: "email", message: "Taken." },
    ]);
    expect(fieldErrors(err, { "salary.amount": "salary" })).toEqual({ salary: "Too low.", email: "Taken." });
  });

  it("returns nothing for other errors", () => {
    expect(fieldErrors(new Error("boom"))).toEqual({});
  });
});
