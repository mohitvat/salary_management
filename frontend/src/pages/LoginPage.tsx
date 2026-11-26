// Login page.
import { useState } from "react";
import { Alert, Button, Center, Paper, PasswordInput, Stack, Text, TextInput, Title } from "@mantine/core";
import { useAuth } from "../hooks/useAuth";
import { COMMON_TEXT } from "../constants/text/common.text";
import { LOGIN_TEXT } from "../constants/text/login.text";

export function LoginPage() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(await signIn(email.trim(), password));
    setBusy(false);
  }

  return (
    <Center mih="100vh" p="md" bg="gray.0">
      <Paper withBorder shadow="sm" p="xl" radius="md" w="100%" maw={380}>
        <form onSubmit={submit}>
          <Stack>
            <div>
              <Title order={2}>{COMMON_TEXT.appName}</Title>
              <Text c="dimmed" size="sm">
                {LOGIN_TEXT.subtitle}
              </Text>
            </div>
            {error && <Alert color="red">{error}</Alert>}
            <TextInput label={LOGIN_TEXT.email} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.currentTarget.value)} />
            <PasswordInput label={LOGIN_TEXT.password} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.currentTarget.value)} />
            <Button type="submit" loading={busy} fullWidth>
              {LOGIN_TEXT.submit}
            </Button>
          </Stack>
        </form>
      </Paper>
    </Center>
  );
}
