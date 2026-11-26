// Tests for the pay insights page.
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { InsightsPage } from "../../src/pages/InsightsPage";
import { INSIGHTS_TEXT } from "../../src/constants/text/insights.text";
import { renderWithProviders } from "../helpers/render";

describe("InsightsPage", () => {
  it("answers what we pay for a role in a country", async () => {
    const { container } = renderWithProviders(<InsightsPage />, { route: "/insights?country=IN&jobTitle=Software%20Engineer" });
    expect(await screen.findByText(INSIGHTS_TEXT.groupCount(1, 400))).toBeInTheDocument();
    expect(container.textContent).toContain("We pay 400 people as Software Engineer in India.");
    expect(screen.getAllByText("₹25,05,000").length).toBeGreaterThan(0);
  });

  it("gives a tip when no filters are picked", async () => {
    renderWithProviders(<InsightsPage />, { route: "/insights" });
    expect(await screen.findByText(INSIGHTS_TEXT.tip)).toBeInTheDocument();
  });
});
