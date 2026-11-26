// Tests for the add and edit employee form.
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { EmployeeFormModal } from "../../src/components/employees/EmployeeFormModal";
import { EMPLOYEE_FORM_TEXT } from "../../src/constants/text/employeeForm.text";
import { renderWithProviders } from "../helpers/render";
import { employee } from "../helpers/fixtures";

describe("EmployeeFormModal", () => {
  it("asks for the required fields when adding", async () => {
    const { user } = renderWithProviders(<EmployeeFormModal opened onClose={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: EMPLOYEE_FORM_TEXT.submitAdd }));
    expect(await screen.findByText(EMPLOYEE_FORM_TEXT.errors.name)).toBeInTheDocument();
    expect(screen.getByText(EMPLOYEE_FORM_TEXT.errors.email)).toBeInTheDocument();
    expect(screen.getByText(EMPLOYEE_FORM_TEXT.errors.country)).toBeInTheDocument();
    expect(screen.getByText(EMPLOYEE_FORM_TEXT.errors.salary)).toBeInTheDocument();
  });

  it("fills in the employee when editing, without a salary field", async () => {
    renderWithProviders(<EmployeeFormModal opened onClose={vi.fn()} employee={employee} />);
    expect(screen.getByLabelText(/Full name/)).toHaveValue("Asha Rao");
    expect(screen.queryByText(EMPLOYEE_FORM_TEXT.moveDivider)).not.toBeInTheDocument();
  });

  it("asks for a new salary when the country changes", async () => {
    const { user } = renderWithProviders(<EmployeeFormModal opened onClose={vi.fn()} employee={employee} />);
    await user.click(screen.getByRole("combobox", { name: /Country/ }));
    await user.click(await screen.findByRole("option", { name: /United Kingdom/ }));
    expect(await screen.findByText(EMPLOYEE_FORM_TEXT.moveDivider)).toBeInTheDocument();
    expect(screen.getByLabelText(/New yearly salary/)).toBeInTheDocument();
  });
});
