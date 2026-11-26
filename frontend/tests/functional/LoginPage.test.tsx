// Tests for the login page.
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { LoginPage } from "../../src/pages/LoginPage";
import { AuthContext, type AuthState } from "../../src/hooks/useAuth";
import { LOGIN_TEXT } from "../../src/constants/text/login.text";
import { renderWithProviders } from "../helpers/render";

function renderLogin(signIn: AuthState["signIn"]) {
  const auth: AuthState = { loading: false, email: null, signIn, signOut: vi.fn() };
  return renderWithProviders(
    <AuthContext.Provider value={auth}>
      <LoginPage />
    </AuthContext.Provider>,
  );
}

describe("LoginPage", () => {
  it("logs in with the typed email and password", async () => {
    const signIn = vi.fn(async () => null);
    const { user } = renderLogin(signIn);
    await user.type(screen.getByLabelText(/Email/), "  hr@acme.com ");
    await user.type(screen.getByLabelText(/Password/), "secret");
    await user.click(screen.getByRole("button", { name: LOGIN_TEXT.submit }));
    expect(signIn).toHaveBeenCalledWith("hr@acme.com", "secret");
  });

  it("shows an error for a wrong password", async () => {
    const { user } = renderLogin(vi.fn(async () => LOGIN_TEXT.wrongLogin));
    await user.type(screen.getByLabelText(/Email/), "hr@acme.com");
    await user.type(screen.getByLabelText(/Password/), "wrong");
    await user.click(screen.getByRole("button", { name: LOGIN_TEXT.submit }));
    expect(await screen.findByText(LOGIN_TEXT.wrongLogin)).toBeInTheDocument();
  });
});
