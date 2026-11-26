// One employee's page.
import { useState } from "react";
import { Alert, Anchor, Badge, Button, Grid, Group, Modal, Paper, SimpleGrid, Skeleton, Stack, Text, Title } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconArrowLeft, IconCash, IconPencil, IconUserCheck, IconUserOff } from "@tabler/icons-react";
import { Link, useParams } from "react-router";
import { useEmployee, useUpdateEmployee } from "../hooks/useEmployees";
import { formatDate, tenure } from "../utils/dates";
import { formatMoney } from "../utils/money";
import { COMMON_TEXT } from "../constants/text/common.text";
import { EMPLOYEE_DETAIL_TEXT } from "../constants/text/employeeDetail.text";
import { EmployeeFormModal } from "../components/employees/EmployeeFormModal";
import { RaiseModal } from "../components/employees/RaiseModal";
import { PeerComparisonCard } from "../components/employees/PeerComparisonCard";
import { SalaryHistory } from "../components/employees/SalaryHistory";

export function EmployeeDetailPage() {
  const { id = "" } = useParams();
  const { data: emp, isPending, isError, error } = useEmployee(id);
  const setStatus = useUpdateEmployee(id);
  const [editing, setEditing] = useState(false);
  const [raising, setRaising] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const back = (
    <Anchor component={Link} to="/employees" size="sm">
      <Group gap={4}>
        <IconArrowLeft size={14} /> {EMPLOYEE_DETAIL_TEXT.back}
      </Group>
    </Anchor>
  );

  if (isError) {
    return (
      <Stack>
        {back}
        <Alert color="red" title={EMPLOYEE_DETAIL_TEXT.loadError}>
          {error.message}
        </Alert>
      </Stack>
    );
  }
  if (isPending) {
    return (
      <Stack>
        {back}
        <Skeleton h={40} w={300} />
        <Skeleton h={160} />
        <Skeleton h={240} />
      </Stack>
    );
  }

  async function changeStatus(status: "active" | "left") {
    try {
      await setStatus.mutateAsync({ status });
      notifications.show({ color: "green", message: status === "left" ? EMPLOYEE_DETAIL_TEXT.markedLeft(emp!.fullName) : EMPLOYEE_DETAIL_TEXT.markedActive(emp!.fullName) });
      setConfirmLeave(false);
    } catch (err) {
      notifications.show({ color: "red", message: (err as Error).message });
    }
  }

  const current = emp.currentSalary;

  return (
    <Stack>
      {back}
      <Group justify="space-between" align="flex-start">
        <div>
          <Group gap="sm">
            <Title order={2}>{emp.fullName}</Title>
            {emp.status === "left" && (
              <Badge color="gray" size="lg" variant="light">
                {COMMON_TEXT.left}
              </Badge>
            )}
          </Group>
          <Text c="dimmed">
            {emp.jobTitle} · {emp.department} · {emp.countryName}
          </Text>
        </div>
        <Group gap="xs">
          {emp.status === "active" && (
            <Button leftSection={<IconCash size={16} />} onClick={() => setRaising(true)}>
              {EMPLOYEE_DETAIL_TEXT.giveRaise}
            </Button>
          )}
          <Button variant="default" leftSection={<IconPencil size={16} />} onClick={() => setEditing(true)}>
            {EMPLOYEE_DETAIL_TEXT.edit}
          </Button>
          {emp.status === "active" ? (
            <Button variant="subtle" color="red" leftSection={<IconUserOff size={16} />} onClick={() => setConfirmLeave(true)}>
              {EMPLOYEE_DETAIL_TEXT.markLeft}
            </Button>
          ) : (
            <Button variant="subtle" leftSection={<IconUserCheck size={16} />} loading={setStatus.isPending} onClick={() => void changeStatus("active")}>
              {EMPLOYEE_DETAIL_TEXT.markActive}
            </Button>
          )}
        </Group>
      </Group>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Stack>
            <Paper withBorder p="md" radius="md">
              <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                {EMPLOYEE_DETAIL_TEXT.currentSalary}
              </Text>
              <Text fz={32} fw={700} className="num" lh={1.2}>
                {current ? formatMoney(current.amount, current.currency) : COMMON_TEXT.noValue}
              </Text>
              {current && current.currency !== "USD" && (
                <Text c="dimmed" size="sm" className="num">
                  {EMPLOYEE_DETAIL_TEXT.atFixedRate(formatMoney(current.amountUsd, "USD"))}
                </Text>
              )}
              {current && (
                <Text size="sm" mt={4}>
                  {EMPLOYEE_DETAIL_TEXT.since(formatDate(current.effectiveFrom!))}
                </Text>
              )}
            </Paper>
            <Paper withBorder p="md" radius="md">
              <SimpleGrid cols={2} spacing="sm">
                <Detail label={EMPLOYEE_DETAIL_TEXT.details.employeeId} value={emp.employeeCode} />
                <Detail label={EMPLOYEE_DETAIL_TEXT.details.email} value={emp.email} />
                <Detail label={EMPLOYEE_DETAIL_TEXT.details.country} value={`${emp.countryName} (${emp.countryCurrency})`} />
                <Detail label={EMPLOYEE_DETAIL_TEXT.details.department} value={emp.department} />
                <Detail label={EMPLOYEE_DETAIL_TEXT.details.hired} value={formatDate(emp.hireDate)} />
                <Detail label={EMPLOYEE_DETAIL_TEXT.details.withCompany} value={tenure(emp.hireDate)} />
              </SimpleGrid>
            </Paper>
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 7 }}>
          <PeerComparisonCard employeeId={emp.id} enabled={Boolean(current)} />
        </Grid.Col>
      </Grid>

      <SalaryHistory salaries={emp.salaries} />

      <EmployeeFormModal opened={editing} onClose={() => setEditing(false)} employee={emp} />
      <RaiseModal opened={raising} onClose={() => setRaising(false)} employee={emp} />
      <Modal opened={confirmLeave} onClose={() => setConfirmLeave(false)} title={EMPLOYEE_DETAIL_TEXT.leaveConfirm.title(emp.fullName)}>
        <Stack>
          <Text size="sm">{EMPLOYEE_DETAIL_TEXT.leaveConfirm.body}</Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setConfirmLeave(false)}>
              {COMMON_TEXT.cancel}
            </Button>
            <Button color="red" loading={setStatus.isPending} onClick={() => void changeStatus("left")}>
              {EMPLOYEE_DETAIL_TEXT.leaveConfirm.confirm}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ minWidth: 0 }}>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      <Text size="sm" truncate title={value}>
        {value}
      </Text>
    </div>
  );
}
