// Tests for one employee's page.
import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { EmployeeDetailPage } from "../../src/pages/EmployeeDetailPage";
import { EMPLOYEE_DETAIL_TEXT } from "../../src/constants/text/employeeDetail.text";
import { PEERS_TEXT } from "../../src/constants/text/peers.text";
import { renderWithProviders } from "../helpers/render";
import { server } from "../helpers/server";
import { API, employee } from "../helpers/fixtures";

const renderPage = () =>
  renderWithProviders(<EmployeeDetailPage />, { route: `/employees/${employee.id}`, path: "/employees/:id" });

describe("EmployeeDetailPage", () => {
  it("shows the employee, current salary, history and peer comparison", async () => {
    renderPage();
    expect(await screen.findByRole("heading", { name: "Asha Rao" })).toBeInTheDocument();
    expect(screen.getAllByText("₹12,00,000").length).toBeGreaterThan(0);
    expect(screen.getByText("Promotion")).toBeInTheDocument();
    expect(screen.getByText("Starting salary")).toBeInTheDocument();
    expect(screen.getByText("+20.0%")).toBeInTheDocument();
    expect(await screen.findByText(PEERS_TEXT.position.below)).toBeInTheDocument();
  });

  it("marks someone as left after asking first", async () => {
    let body: unknown;
    server.use(http.patch(`${API}/employees/:id`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ ...employee, status: "left" });
    }));
    const { user } = renderPage();
    await user.click(await screen.findByRole("button", { name: EMPLOYEE_DETAIL_TEXT.markLeft }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(EMPLOYEE_DETAIL_TEXT.leaveConfirm.body)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: EMPLOYEE_DETAIL_TEXT.leaveConfirm.confirm }));
    expect(await screen.findByText(EMPLOYEE_DETAIL_TEXT.markedLeft("Asha Rao"))).toBeInTheDocument();
    expect(body).toEqual({ status: "left" });
  });

  it("shows an error for an unknown employee", async () => {
    server.use(http.get(`${API}/employees/:id`, () => HttpResponse.json({ error: "Employee not found." }, { status: 404 })));
    renderPage();
    expect(await screen.findByText(EMPLOYEE_DETAIL_TEXT.loadError)).toBeInTheDocument();
  });
});
