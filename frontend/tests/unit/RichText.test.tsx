// Tests for bold text rendering.
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { RichText } from "../../src/components/common/RichText";

describe("RichText", () => {
  it("makes **marked** words bold and keeps the rest plain", () => {
    const { container } = render(<RichText>{"We pay **400** people as **Engineer**."}</RichText>);
    expect(container.textContent).toBe("We pay 400 people as Engineer.");
    expect(screen.getByText("400").tagName).toBe("B");
    expect(screen.getByText("Engineer").tagName).toBe("B");
  });
});
