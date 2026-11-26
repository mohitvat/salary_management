// Pay insights page.
import { useMemo, useState } from "react";
import {
  Alert,
  Group,
  Paper,
  ScrollArea,
  SegmentedControl,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { IconChevronDown, IconChevronUp, IconSelector } from "@tabler/icons-react";
import { useNavigate, useSearchParams } from "react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useInsights } from "../hooks/useInsights";
import { useLookups } from "../hooks/useLookups";
import { formatMoney } from "../utils/money";
import type { InsightGroup } from "../types/insight.types";
import { COMMON_TEXT } from "../constants/text/common.text";
import { INSIGHTS_TEXT } from "../constants/text/insights.text";
import { RichText } from "../components/common/RichText";

type SortKey = "country" | "jobTitle" | "count" | "min" | "median" | "average" | "max";

export function InsightsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const country = params.get("country") ?? undefined;
  const jobTitle = params.get("jobTitle") ?? undefined;
  const department = params.get("department") ?? undefined;
  const [currencyMode, setCurrencyMode] = useState<"local" | "usd">("local");
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "country", desc: false });

  const lookups = useLookups();
  const { data, isPending, isError, error } = useInsights({ country, jobTitle, department });

  const set = (key: string, v: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (v) next.set(key, v);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  const groups = data?.groups ?? [];
  const useUsd = currencyMode === "usd";
  const value = (g: InsightGroup, k: "min" | "median" | "average" | "max") => (useUsd ? g.usd[k] : g[k]);
  const cur = (g: InsightGroup) => (useUsd ? "USD" : g.currency);

  const sorted = useMemo(() => {
    const rows = [...groups];
    const key = sort.key;
    rows.sort((a, b) => {
      let cmp: number;
      if (key === "country") cmp = a.countryName.localeCompare(b.countryName) || a.jobTitle.localeCompare(b.jobTitle);
      else if (key === "jobTitle") cmp = a.jobTitle.localeCompare(b.jobTitle) || a.countryName.localeCompare(b.countryName);
      else if (key === "count") cmp = a.count - b.count;
      else cmp = a.usd[key] - b.usd[key];
      return sort.desc ? -cmp : cmp;
    });
    return rows;
  }, [groups, sort]);

  const single = country && jobTitle ? groups[0] : undefined;
  const totalPeople = groups.reduce((s, g) => s + g.count, 0);
  const countryName = lookups.data?.countries.find((c) => c.code === country)?.name;

  const chart = useMemo(() => {
    if (jobTitle && !country) {
      return {
        title: INSIGHTS_TEXT.chartByCountry.title(jobTitle),
        note: INSIGHTS_TEXT.chartByCountry.note,
        currency: "USD",
        rows: [...groups].sort((a, b) => b.usd.median - a.usd.median).map((g) => ({ name: g.countryName, value: g.usd.median, people: g.count })),
      };
    }
    if (country && !jobTitle) {
      const c = groups[0]?.currency ?? "USD";
      return {
        title: INSIGHTS_TEXT.chartByJobTitle.title(countryName ?? country),
        note: INSIGHTS_TEXT.chartByJobTitle.note(c),
        currency: c,
        rows: [...groups].sort((a, b) => b.median - a.median).map((g) => ({ name: g.jobTitle, value: g.median, people: g.count })),
      };
    }
    return null;
  }, [groups, country, jobTitle, countryName]);

  const SortTh = ({ k, label, right }: { k: SortKey; label: string; right?: boolean }) => {
    const active = sort.key === k;
    const Icon = active ? (sort.desc ? IconChevronDown : IconChevronUp) : IconSelector;
    return (
      <Table.Th ta={right ? "right" : undefined}>
        <UnstyledButton onClick={() => setSort({ key: k, desc: active ? !sort.desc : k !== "country" && k !== "jobTitle" })}>
          <Group gap={4} wrap="nowrap" justify={right ? "flex-end" : "flex-start"}>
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
      <div>
        <Title order={2}>{INSIGHTS_TEXT.title}</Title>
        <Text c="dimmed" size="sm">
          {INSIGHTS_TEXT.subtitle}
        </Text>
      </div>

      <Paper withBorder p="sm" radius="md">
        <Group gap="sm" align="flex-end" wrap="wrap">
          <Select
            label={COMMON_TEXT.filters.country}
            placeholder={COMMON_TEXT.filters.allCountries}
            data={lookups.data?.countries.map((c) => ({ value: c.code, label: c.name })) ?? []}
            value={country ?? null}
            onChange={(v) => set("country", v)}
            clearable
            searchable
            style={{ flex: "1 1 180px" }}
          />
          <Select
            label={COMMON_TEXT.filters.jobTitle}
            placeholder={COMMON_TEXT.filters.allJobTitles}
            data={lookups.data?.jobTitles ?? []}
            value={jobTitle ?? null}
            onChange={(v) => set("jobTitle", v)}
            clearable
            searchable
            style={{ flex: "1 1 220px" }}
          />
          <Select
            label={COMMON_TEXT.filters.department}
            placeholder={COMMON_TEXT.filters.allDepartments}
            data={lookups.data?.departments ?? []}
            value={department ?? null}
            onChange={(v) => set("department", v)}
            clearable
            searchable
            style={{ flex: "1 1 180px" }}
          />
          <SegmentedControl
            value={currencyMode}
            onChange={(v) => setCurrencyMode(v as "local" | "usd")}
            data={[
              { value: "local", label: INSIGHTS_TEXT.currency.local },
              { value: "usd", label: INSIGHTS_TEXT.currency.usd },
            ]}
          />
        </Group>
      </Paper>

      {isError && <Alert color="red">{error.message}</Alert>}

      {country && jobTitle && !isPending && (
        <Paper withBorder p="md" radius="md">
          {single ? (
            <Stack gap="sm">
              <Text>
                <RichText>
                  {INSIGHTS_TEXT.summary(
                    single.count,
                    single.jobTitle,
                    single.countryName,
                    formatMoney(value(single, "median"), cur(single)),
                    !useUsd && single.currency !== "USD" ? formatMoney(single.usd.median, "USD") : null,
                  )}
                </RichText>
              </Text>
              <SimpleGrid cols={{ base: 2, sm: 5 }}>
                <BigStat label={COMMON_TEXT.stats.people} value={single.count.toLocaleString()} />
                <BigStat label={COMMON_TEXT.stats.lowest} value={formatMoney(value(single, "min"), cur(single))} />
                <BigStat label={COMMON_TEXT.stats.median} value={formatMoney(value(single, "median"), cur(single))} highlight />
                <BigStat label={COMMON_TEXT.stats.average} value={formatMoney(value(single, "average"), cur(single))} />
                <BigStat label={COMMON_TEXT.stats.highest} value={formatMoney(value(single, "max"), cur(single))} />
              </SimpleGrid>
              <Text size="xs" c="dimmed">
                {INSIGHTS_TEXT.medianNote}
              </Text>
            </Stack>
          ) : (
            <Text c="dimmed">{INSIGHTS_TEXT.nobody(jobTitle, countryName ?? country)}</Text>
          )}
        </Paper>
      )}

      {chart && chart.rows.length > 0 && (
        <Paper withBorder p="md" radius="md">
          <Title order={4}>{chart.title}</Title>
          <Text size="sm" c="dimmed" mb="sm">
            {chart.note}
          </Text>
          <div style={{ width: "100%", height: Math.max(200, chart.rows.length * 30 + 40) }}>
            <ResponsiveContainer>
              <BarChart data={chart.rows} layout="vertical" margin={{ left: 8, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickFormatter={(v: number) => formatMoney(v, chart.currency, { compact: true })} tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="name" width={170} tick={{ fontSize: 12 }} interval={0} />
                <Tooltip
                  formatter={(v, _n, item) => [
                    INSIGHTS_TEXT.chartTooltip(formatMoney(Number(v), chart.currency), (item.payload as { people: number }).people),
                    COMMON_TEXT.stats.median,
                  ]}
                />
                <Bar dataKey="value" fill="var(--mantine-color-blue-6)" radius={[0, 4, 4, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Paper>
      )}

      {!country && !jobTitle && (
        <Text size="sm" c="dimmed">
          {INSIGHTS_TEXT.tip}
        </Text>
      )}

      <Paper withBorder radius="md">
        <Group justify="space-between" p="sm">
          <Text fw={600}>
            {INSIGHTS_TEXT.groupCount(groups.length, totalPeople)}
          </Text>
          <Text size="xs" c="dimmed">
            {INSIGHTS_TEXT.rowHint}
          </Text>
        </Group>
        <ScrollArea.Autosize mah={600}>
          <Table highlightOnHover stickyHeader miw={820} verticalSpacing="xs">
            <Table.Thead>
              <Table.Tr>
                <SortTh k="country" label={COMMON_TEXT.filters.country} />
                <SortTh k="jobTitle" label={COMMON_TEXT.filters.jobTitle} />
                <SortTh k="count" label={COMMON_TEXT.stats.people} right />
                <SortTh k="min" label={COMMON_TEXT.stats.lowest} right />
                <SortTh k="median" label={COMMON_TEXT.stats.median} right />
                <SortTh k="average" label={COMMON_TEXT.stats.average} right />
                <SortTh k="max" label={COMMON_TEXT.stats.highest} right />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {isPending &&
                Array.from({ length: 6 }).map((_, i) => (
                  <Table.Tr key={i}>
                    <Table.Td colSpan={7}>
                      <Skeleton h={18} />
                    </Table.Td>
                  </Table.Tr>
                ))}
              {sorted.map((g) => (
                <Table.Tr
                  key={`${g.countryCode}-${g.jobTitle}`}
                  className="clickable-row"
                  onClick={() => navigate(`/employees?country=${g.countryCode}&jobTitle=${encodeURIComponent(g.jobTitle)}&sort=-salary`)}
                >
                  <Table.Td>{g.countryName}</Table.Td>
                  <Table.Td>{g.jobTitle}</Table.Td>
                  <Table.Td ta="right" className="num">
                    {g.count}
                  </Table.Td>
                  <Table.Td ta="right" className="num">
                    {formatMoney(value(g, "min"), cur(g))}
                  </Table.Td>
                  <Table.Td ta="right" className="num" fw={600}>
                    {formatMoney(value(g, "median"), cur(g))}
                  </Table.Td>
                  <Table.Td ta="right" className="num">
                    {formatMoney(value(g, "average"), cur(g))}
                  </Table.Td>
                  <Table.Td ta="right" className="num">
                    {formatMoney(value(g, "max"), cur(g))}
                  </Table.Td>
                </Table.Tr>
              ))}
              {!isPending && groups.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={7}>
                    <Text ta="center" c="dimmed" py="lg">
                      {INSIGHTS_TEXT.noResults}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </ScrollArea.Autosize>
      </Paper>
    </Stack>
  );
}

function BigStat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Paper p="sm" radius="md" bg={highlight ? "blue.0" : "gray.0"}>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      <Text fw={700} size="lg" className="num">
        {value}
      </Text>
    </Paper>
  );
}
