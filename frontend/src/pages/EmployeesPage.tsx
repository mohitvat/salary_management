// Employee list with search and filters.
import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Group,
  Pagination,
  Paper,
  ScrollArea,
  SegmentedControl,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconChevronDown, IconChevronUp, IconPlus, IconSearch, IconSelector } from "@tabler/icons-react";
import { useNavigate, useSearchParams } from "react-router";
import { PAGE_SIZE } from "../constants/app";
import { COMMON_TEXT } from "../constants/text/common.text";
import { EMPLOYEES_TEXT } from "../constants/text/employees.text";
import { useEmployees } from "../hooks/useEmployees";
import { useLookups } from "../hooks/useLookups";
import { formatDate } from "../utils/dates";
import { MoneyCell } from "../components/common/MoneyCell";
import { EmployeeFormModal } from "../components/employees/EmployeeFormModal";

export function EmployeesPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [debounced] = useDebouncedValue(search.trim(), 250);
  const [adding, setAdding] = useState(false);

  const filters = {
    q: params.get("q") ?? undefined,
    country: params.get("country") ?? undefined,
    jobTitle: params.get("jobTitle") ?? undefined,
    department: params.get("department") ?? undefined,
    status: params.get("status") ?? "active",
    sort: params.get("sort") ?? "name",
    page: Number(params.get("page") ?? 1),
    pageSize: PAGE_SIZE,
  };

  function update(changes: Record<string, string | null | undefined>, resetPage = true) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(changes)) {
          if (v) next.set(k, v);
          else next.delete(k);
        }
        if (resetPage) next.delete("page");
        return next;
      },
      { replace: true },
    );
  }

  useEffect(() => {
    if (debounced !== (params.get("q") ?? "")) update({ q: debounced });
  }, [debounced]);

  const lookups = useLookups();
  const { data, isPending, isError, error, isPlaceholderData } = useEmployees(filters);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
  const anyFilter = filters.q || filters.country || filters.jobTitle || filters.department;

  const SortHeader = ({ field, label, align }: { field: string; label: string; align?: "right" }) => {
    const active = filters.sort.replace("-", "") === field;
    const desc = filters.sort.startsWith("-");
    const Icon = active ? (desc ? IconChevronDown : IconChevronUp) : IconSelector;
    return (
      <Table.Th ta={align}>
        <UnstyledButton
          onClick={() => update({ sort: active && !desc ? `-${field}` : field })}
          aria-label={COMMON_TEXT.sortBy(label)}
        >
          <Group gap={4} wrap="nowrap" justify={align === "right" ? "flex-end" : "flex-start"}>
            <Text fw={700} size="sm">
              {label}
            </Text>
            <Icon size={14} />
          </Group>
        </UnstyledButton>
      </Table.Th>
    );
  };

  return (
    <Stack>
      <Group justify="space-between">
        <div>
          <Title order={2}>{EMPLOYEES_TEXT.title}</Title>
          <Text c="dimmed" size="sm">
            {data ? EMPLOYEES_TEXT.count(data.total, filters.status === "left", Boolean(anyFilter)) : " "}
          </Text>
        </div>
        <Button leftSection={<IconPlus size={16} />} onClick={() => setAdding(true)}>
          {EMPLOYEES_TEXT.addButton}
        </Button>
      </Group>

      <Paper withBorder p="sm" radius="md">
        <Group gap="sm" align="flex-end" wrap="wrap">
          <TextInput
            label={EMPLOYEES_TEXT.searchLabel}
            placeholder={EMPLOYEES_TEXT.searchPlaceholder}
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            style={{ flex: "2 1 220px" }}
            autoFocus
          />
          <Select
            label={COMMON_TEXT.filters.country}
            placeholder={COMMON_TEXT.filters.allCountries}
            data={lookups.data?.countries.map((c) => ({ value: c.code, label: c.name })) ?? []}
            value={filters.country ?? null}
            onChange={(v) => update({ country: v })}
            clearable
            searchable
            style={{ flex: "1 1 160px" }}
          />
          <Select
            label={COMMON_TEXT.filters.jobTitle}
            placeholder={COMMON_TEXT.filters.allJobTitles}
            data={lookups.data?.jobTitles ?? []}
            value={filters.jobTitle ?? null}
            onChange={(v) => update({ jobTitle: v })}
            clearable
            searchable
            style={{ flex: "1 1 180px" }}
          />
          <Select
            label={COMMON_TEXT.filters.department}
            placeholder={COMMON_TEXT.filters.allDepartments}
            data={lookups.data?.departments ?? []}
            value={filters.department ?? null}
            onChange={(v) => update({ department: v })}
            clearable
            searchable
            style={{ flex: "1 1 160px" }}
          />
          <SegmentedControl
            value={filters.status}
            onChange={(v) => update({ status: v === "active" ? null : v })}
            data={[
              { value: "active", label: EMPLOYEES_TEXT.status.active },
              { value: "left", label: EMPLOYEES_TEXT.status.left },
              { value: "all", label: EMPLOYEES_TEXT.status.all },
            ]}
          />
          {anyFilter && (
            <Button
              variant="subtle"
              onClick={() => {
                setSearch("");
                update({ q: null, country: null, jobTitle: null, department: null });
              }}
            >
              {EMPLOYEES_TEXT.clearFilters}
            </Button>
          )}
        </Group>
      </Paper>

      {isError ? (
        <Alert color="red" title={EMPLOYEES_TEXT.loadError}>
          {error.message}
        </Alert>
      ) : (
        <Paper withBorder radius="md">
          <ScrollArea>
            <Table highlightOnHover verticalSpacing="sm" miw={860} style={{ opacity: isPlaceholderData ? 0.6 : 1 }}>
              <Table.Thead>
                <Table.Tr>
                  <SortHeader field="name" label={EMPLOYEES_TEXT.columns.name} />
                  <Table.Th>{EMPLOYEES_TEXT.columns.jobTitle}</Table.Th>
                  <Table.Th>{EMPLOYEES_TEXT.columns.department}</Table.Th>
                  <Table.Th>{EMPLOYEES_TEXT.columns.country}</Table.Th>
                  <SortHeader field="hireDate" label={EMPLOYEES_TEXT.columns.hired} />
                  <SortHeader field="salary" label={EMPLOYEES_TEXT.columns.salary} align="right" />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {isPending &&
                  Array.from({ length: 8 }).map((_, i) => (
                    <Table.Tr key={i}>
                      {Array.from({ length: 6 }).map((__, j) => (
                        <Table.Td key={j}>
                          <Skeleton h={18} />
                        </Table.Td>
                      ))}
                    </Table.Tr>
                  ))}
                {data?.items.map((e) => (
                  <Table.Tr key={e.id} className="clickable-row" onClick={() => navigate(`/employees/${e.id}`)}>
                    <Table.Td>
                      <Group gap="xs" wrap="nowrap">
                        <div>
                          <Text size="sm" fw={500}>
                            {e.fullName}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {e.employeeCode} · {e.email}
                          </Text>
                        </div>
                        {e.status === "left" && (
                          <Badge color="gray" variant="light" size="sm">
                            {COMMON_TEXT.left}
                          </Badge>
                        )}
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{e.jobTitle}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{e.department}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{e.countryName}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" className="num">
                        {formatDate(e.hireDate)}
                      </Text>
                    </Table.Td>
                    <Table.Td ta="right">{e.currentSalary ? <MoneyCell {...e.currentSalary} /> : COMMON_TEXT.noValue}</Table.Td>
                  </Table.Tr>
                ))}
                {data && data.items.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={6}>
                      <Text ta="center" c="dimmed" py="xl">
                        {EMPLOYEES_TEXT.noResults}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Paper>
      )}

      {data && data.total > PAGE_SIZE && (
        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            {EMPLOYEES_TEXT.showing((filters.page - 1) * PAGE_SIZE + 1, Math.min(filters.page * PAGE_SIZE, data.total), data.total)}
          </Text>
          <Pagination
            total={totalPages}
            value={Math.min(filters.page, totalPages)}
            onChange={(p) => update({ page: p === 1 ? null : String(p) }, false)}
            siblings={1}
          />
        </Group>
      )}

      <EmployeeFormModal
        opened={adding}
        onClose={() => setAdding(false)}
        onSaved={(emp) => navigate(`/employees/${emp.id}`)}
      />
    </Stack>
  );
}
