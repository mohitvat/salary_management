// Keeps track of the logged-in user for the whole app.
import { useEffect, useState, type ReactNode } from "react";
import { AuthContext, type AuthState } from "../../hooks/useAuth";
import * as authService from "../../services/auth.service";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    void authService.getCurrentEmail().then((current) => {
      setEmail(current);
      setLoading(false);
    });
    return authService.onAuthChange(setEmail);
  }, []);

  const value: AuthState = { loading, email, signIn: authService.signIn, signOut: authService.signOut };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
