// Shows a message while the server wakes up.
import { useEffect, useState, type ReactNode } from "react";
import { Center, Loader, Stack, Text, Title } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../constants/queryKeys";
import { COMMON_TEXT } from "../../constants/text/common.text";
import { checkHealth } from "../../services/apiClient";

export function ServerWakeGate({ children }: { children: ReactNode }) {
  const [slow, setSlow] = useState(false);
  const health = useQuery({
    queryKey: queryKeys.health,
    queryFn: checkHealth,
    retry: 30,
    retryDelay: 3000,
    staleTime: Infinity,
  });

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 1500);
    return () => clearTimeout(t);
  }, []);

  if (health.isSuccess) return <>{children}</>;
  if (!slow && !health.isError) return null;

  return (
    <Center h="100vh" p="md">
      <Stack align="center" gap="sm" maw={420} ta="center">
        {health.isError ? (
          <>
            <Title order={3}>{COMMON_TEXT.serverWake.downTitle}</Title>
            <Text c="dimmed">{COMMON_TEXT.serverWake.downBody}</Text>
          </>
        ) : (
          <>
            <Loader />
            <Title order={3}>{COMMON_TEXT.serverWake.wakingTitle}</Title>
            <Text c="dimmed">{COMMON_TEXT.serverWake.wakingBody}</Text>
          </>
        )}
      </Stack>
    </Center>
  );
}
