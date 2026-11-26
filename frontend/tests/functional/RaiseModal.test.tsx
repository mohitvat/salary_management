// Tests for the give raise form.
import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { RaiseModal } from "../../src/components/employees/RaiseModal";
import { RAISE_TEXT } from "../../src/constants/text/raise.text";
import { todayIso } from "../../src/utils/dates";
import { renderWithProviders } from "../helpers/render";
import { server } from "../helpers/server";
import { API, employee } from "../helpers/fixtures";

function renderRaise() {
  const onClose = vi.fn();
  const view = renderWithProviders(<RaiseModal opened onClose={onClose} employee={employee} />);
  return { ...view, onClose };
}

describe("RaiseModal", () => {
  it("works out the new salary from a percentage", async () => {
    const { user } = renderRaise();
    await user.type(screen.getByLabelText(RAISE_TEXT.raise), "5");
    expect(screen.getByLabelText(/New yearly salary/)).toHaveValue("₹ 12,60,000");
    expect(screen.getByText(/\+5\.0%/)).toBeInTheDocument();
  });

  it("warns about a pay cut", async () => {
    const { user } = renderRaise();
    await user.type(screen.getByLabelText(/New yearly salary/), "1000000");
    expect(screen.getByText(RAISE_TEXT.payCut.trim(), { exact: false })).toBeInTheDocument();
  });

  it("blocks a date before the current salary", async () => {
    const { user } = renderRaise();
    await user.type(screen.getByLabelText(/New yearly salary/), "1300000");
    fireEvent.change(screen.getByLabelText(/Starts on/), { target: { value: "2023-01-01" } });
    await user.click(screen.getByRole("button", { name: RAISE_TEXT.submit }));
    expect(await screen.findByText(RAISE_TEXT.errors.dateNotAfterCurrent("1 Apr 2023"))).toBeInTheDocument();
  });

  it("saves the new salary in minor units and closes", async () => {
    let body: unknown;
    server.use(http.post(`${API}/employees/:id/salaries`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json(employee, { status: 201 });
    }));
    const { user, onClose } = renderRaise();
    await user.type(screen.getByLabelText(/New yearly salary/), "1300000");
    await user.click(screen.getByRole("button", { name: RAISE_TEXT.submit }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(body).toEqual({ amount: 130_000_000, currency: "INR", effectiveFrom: todayIso(), reason: RAISE_TEXT.defaultReason });
  });

  it("shows the server's rule error under the right field", async () => {
    server.use(http.post(`${API}/employees/:id/salaries`, () =>
      HttpResponse.json({ error: "No.", fields: [{ field: "effectiveFrom", message: "Date clashes." }] }, { status: 422 }),
    ));
    const { user, onClose } = renderRaise();
    await user.type(screen.getByLabelText(/New yearly salary/), "1300000");
    await user.click(screen.getByRole("button", { name: RAISE_TEXT.submit }));
    expect(await screen.findByText("Date clashes.")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
