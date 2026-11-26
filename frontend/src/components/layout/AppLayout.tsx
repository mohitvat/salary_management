// Page layout: top bar and side menu.
import { AppShell, Burger, Button, Group, NavLink, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChartBar, IconLogout, IconUsers } from "@tabler/icons-react";
import { NavLink as RouterNavLink, Outlet, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { COMMON_TEXT } from "../../constants/text/common.text";

export function AppLayout() {
  const [opened, { toggle, close }] = useDisclosure();
  const { email, signOut } = useAuth();
  const { pathname } = useLocation();

  const links = [
    { to: "/employees", label: COMMON_TEXT.nav.employees, icon: IconUsers },
    { to: "/insights", label: COMMON_TEXT.nav.insights, icon: IconChartBar },
  ];

  return (
    <AppShell header={{ height: 56 }} navbar={{ width: 220, breakpoint: "sm", collapsed: { mobile: !opened } }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group gap="sm">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label={COMMON_TEXT.menu} />
            <Text fw={700} size="lg">
              {COMMON_TEXT.appName}
            </Text>
          </Group>
          <Group gap="sm">
            <Text size="sm" c="dimmed" visibleFrom="sm">
              {email}
            </Text>
            <Button variant="subtle" size="xs" leftSection={<IconLogout size={16} />} onClick={() => void signOut()}>
              {COMMON_TEXT.logOut}
            </Button>
          </Group>
        </Group>
      </AppShell.Header>
      <AppShell.Navbar p="sm">
        {links.map((l) => (
          <NavLink
            key={l.to}
            component={RouterNavLink}
            to={l.to}
            label={l.label}
            leftSection={<l.icon size={18} />}
            active={pathname.startsWith(l.to)}
            onClick={close}
          />
        ))}
      </AppShell.Navbar>
      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
