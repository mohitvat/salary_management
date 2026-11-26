// Tests for the employee list page.
import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { EmployeesPage } from "../../src/pages/EmployeesPage";
import { EMPLOYEES_TEXT } from "../../src/constants/text/employees.text";
import { renderWithProviders } from "../helpers/render";
import { server } from "../helpers/server";
import { API, employeePage } from "../helpers/fixtures";

function trackListRequests() {
  const urls: URL[] = [];
  server.use(http.get(`${API}/employees`, ({ request }) => {
    urls.push(new URL(request.url));
    return HttpResponse.json(employeePage);
  }));
  return urls;
}

describe("EmployeesPage", () => {
  it("shows employees with their salary and who has left", async () => {
    renderWithProviders(<EmployeesPage />, { route: "/employees" });
    expect(await screen.findByText("Asha Rao")).toBeInTheDocument();
    expect(screen.getByText("Bilal Khan")).toBeInTheDocument();
    expect(screen.getAllByText("₹12,00,000")).toHaveLength(2);
    const bilalRow = screen.getByText("Bilal Khan").closest("tr")!;
    expect(within(bilalRow).getByText("Left")).toBeInTheDocument();
    expect(screen.getByText(EMPLOYEES_TEXT.count(2, false, false))).toBeInTheDocument();
  });

  it("asks the API for the filters in the URL", async () => {
    const urls = trackListRequests();
    renderWithProviders(<EmployeesPage />, { route: "/employees?country=IN&jobTitle=Software%20Engineer&page=2" });
    await screen.findByText("Asha Rao");
    const params = urls[0].searchParams;
    expect(params.get("country")).toBe("IN");
    expect(params.get("jobTitle")).toBe("Software Engineer");
    expect(params.get("page")).toBe("2");
    expect(params.get("status")).toBe("active");
  });

  it("searches as you type", async () => {
    const urls = trackListRequests();
    const { user } = renderWithProviders(<EmployeesPage />, { route: "/employees" });
    await screen.findByText("Asha Rao");
    await user.type(screen.getByLabelText(EMPLOYEES_TEXT.searchLabel), "asha");
    await waitFor(() => expect(urls.at(-1)!.searchParams.get("q")).toBe("asha"));
  });

  it("says when nothing matches", async () => {
    server.use(http.get(`${API}/employees`, () => HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 25 })));
    renderWithProviders(<EmployeesPage />, { route: "/employees" });
    expect(await screen.findByText(EMPLOYEES_TEXT.noResults)).toBeInTheDocument();
  });

  it("shows an error when the list can't load", async () => {
    server.use(http.get(`${API}/employees`, () => HttpResponse.json({ error: "Database down." }, { status: 500 })));
    renderWithProviders(<EmployeesPage />, { route: "/employees" });
    expect(await screen.findByText(EMPLOYEES_TEXT.loadError)).toBeInTheDocument();
    expect(screen.getByText("Database down.")).toBeInTheDocument();
  });
});
