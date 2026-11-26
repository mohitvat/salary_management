// Salary history chart and table.
import { Badge, Paper, ScrollArea, Stack, Table, Text, Title } from "@mantine/core";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { formatMoney, formatPct } from "../../utils/money";
import { formatDate } from "../../utils/dates";
import type { SalaryEntry } from "../../types/employee.types";
import { COMMON_TEXT } from "../../constants/text/common.text";
import { SALARY_HISTORY_TEXT } from "../../constants/text/salaryHistory.text";

export function SalaryHistory({ salaries }: { salaries: SalaryEntry[] }) {
  const oldestFirst = [...salaries].reverse();
  const mixed = new Set(salaries.map((s) => s.currency)).size > 1;
  const currency = mixed ? "USD" : salaries[0]?.currency ?? "USD";
  const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
  const points = oldestFirst.map((s) => ({ t: toTime(s.effectiveFrom), value: mixed ? s.amountUsd : s.amount }));
  if (points.length) points.push({ t: toTime(new Date().toLocaleDateString("en-CA")), value: points[points.length - 1].value });

  return (
    <Paper withBorder p="md" radius="md">
      <Stack>
        <div>
          <Title order={4}>{SALARY_HISTORY_TEXT.title}</Title>
          <Text size="sm" c="dimmed">
            {SALARY_HISTORY_TEXT.everyChangeKept} {mixed && SALARY_HISTORY_TEXT.mixedCurrency}
          </Text>
        </div>

        {salaries.length > 1 && (
          <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer>
              <LineChart data={points} margin={{ left: 8, right: 16, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="t"
                  type="number"
                  scale="time"
                  domain={["dataMin", "dataMax"]}
                  tickFormatter={(t: number) => new Date(t).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })}
                  tick={{ fontSize: 12 }}
                  minTickGap={40}
                />
                <YAxis tickFormatter={(v: number) => formatMoney(v, currency, { compact: true })} tick={{ fontSize: 12 }} width={70} domain={["auto", "auto"]} />
                <Tooltip
                  formatter={(v) => [formatMoney(Number(v), currency), SALARY_HISTORY_TEXT.tooltipLabel]}
                  labelFormatter={(t) => formatDate(new Date(Number(t)).toISOString().slice(0, 10))}
                />
                <Line type="stepAfter" dataKey="value" stroke="var(--mantine-color-blue-6)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <ScrollArea>
          <Table verticalSpacing="xs" miw={520}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>{SALARY_HISTORY_TEXT.columns.from}</Table.Th>
                <Table.Th ta="right">{SALARY_HISTORY_TEXT.columns.salary}</Table.Th>
                <Table.Th ta="right">{SALARY_HISTORY_TEXT.columns.change}</Table.Th>
                <Table.Th>{SALARY_HISTORY_TEXT.columns.reason}</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {salaries.map((s, i) => (
                <Table.Tr key={s.id}>
                  <Table.Td className="num">
                    {formatDate(s.effectiveFrom)}{" "}
                    {i === 0 && (
                      <Badge size="xs" variant="light" ml={4}>
                        {SALARY_HISTORY_TEXT.current}
                      </Badge>
                    )}
                  </Table.Td>
                  <Table.Td ta="right" className="num" fw={i === 0 ? 600 : undefined}>
                    {formatMoney(s.amount, s.currency)}
                  </Table.Td>
                  <Table.Td ta="right" className="num" c={s.changePct === null ? "dimmed" : s.changePct < 0 ? "red" : "teal"}>
                    {s.changePct === null ? COMMON_TEXT.noValue : formatPct(s.changePct)}
                  </Table.Td>
                  <Table.Td>{s.reason}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea>
      </Stack>
    </Paper>
  );
}
