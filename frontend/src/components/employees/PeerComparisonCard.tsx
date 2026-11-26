// Shows how a salary compares with peers.
import { Alert, Anchor, Badge, Box, Group, Paper, ScrollArea, Skeleton, Stack, Table, Text, Title, Tooltip } from "@mantine/core";
import { Link } from "react-router";
import { PEER_POSITION_COLOR } from "../../constants/app";
import { COMMON_TEXT } from "../../constants/text/common.text";
import { PEERS_TEXT } from "../../constants/text/peers.text";
import { RichText } from "../common/RichText";
import { usePeers } from "../../hooks/useEmployees";
import { formatMoney, formatPct } from "../../utils/money";
import type { PeerComparison } from "../../types/employee.types";

export function PeerComparisonCard({ employeeId, enabled }: { employeeId: string; enabled: boolean }) {
  const { data, isPending, isError, error } = usePeers(employeeId, enabled);

  return (
    <Paper withBorder p="md" radius="md">
      <Stack gap="md">
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={4}>{PEERS_TEXT.title}</Title>
            <Text size="sm" c="dimmed">
              {data ? PEERS_TEXT.subtitle(data.jobTitle, data.countryName) : PEERS_TEXT.subtitleLoading}
            </Text>
          </div>
          {data && (
            <Badge size="lg" variant="light" color={PEER_POSITION_COLOR[data.position]}>
              {PEERS_TEXT.position[data.position]}
            </Badge>
          )}
        </Group>

        {!enabled ? (
          <Text c="dimmed" size="sm">
            {PEERS_TEXT.noSalary}
          </Text>
        ) : isError ? (
          <Alert color="red">{error.message}</Alert>
        ) : isPending ? (
          <Skeleton h={120} />
        ) : (
          <PeerBody data={data} employeeId={employeeId} />
        )}
      </Stack>
    </Paper>
  );
}

function PeerBody({ data, employeeId }: { data: PeerComparison; employeeId: string }) {
  const { stats, currency } = data;
  if (data.position === "no_peers") {
    return (
      <Text size="sm">{PEERS_TEXT.onlyOne(data.jobTitle, data.countryName)}</Text>
    );
  }
  const diff = data.differenceFromMedianPct;
  const fmt = (v: number) => formatMoney(v, currency);
  const comparison =
    Math.abs(diff) < 0.05 ? PEERS_TEXT.exactlyMedian : PEERS_TEXT.fromMedian(formatPct(Math.abs(diff)).replace("+", ""), diff > 0);

  return (
    <Stack gap="md">
      <Text size="sm">
        <RichText>{PEERS_TEXT.summary(fmt(data.amount), comparison, stats.count, fmt(stats.median), Math.round(data.percentile), data.tolerancePct)}</RichText>
      </Text>

      <RangeBar data={data} />

      <Group grow gap="xs">
        <Stat label={COMMON_TEXT.stats.lowest} value={fmt(stats.min)} />
        <Stat label={COMMON_TEXT.stats.median} value={fmt(stats.median)} />
        <Stat label={COMMON_TEXT.stats.average} value={fmt(stats.average)} />
        <Stat label={COMMON_TEXT.stats.highest} value={fmt(stats.max)} />
      </Group>

      <details>
        <summary style={{ cursor: "pointer" }}>
          <Text span size="sm" c="blue">
            {PEERS_TEXT.seeAll(stats.count)}
          </Text>
        </summary>
        <ScrollArea.Autosize mah={300} mt="xs">
          <Table striped>
            <Table.Tbody>
              {data.peers.map((p, i) => (
                <Table.Tr key={p.id} fw={p.isSelf ? 700 : undefined} bg={p.isSelf ? "blue.0" : undefined}>
                  <Table.Td w={40} c="dimmed">
                    {i + 1}
                  </Table.Td>
                  <Table.Td>
                    {p.id === employeeId ? (
                      p.fullName
                    ) : (
                      <Anchor component={Link} to={`/employees/${p.id}`} size="sm">
                        {p.fullName}
                      </Anchor>
                    )}
                  </Table.Td>
                  <Table.Td ta="right" className="num">
                    {fmt(p.amount)}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea.Autosize>
      </details>
    </Stack>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      <Text fw={600} className="num" size="sm">
        {value}
      </Text>
    </Box>
  );
}

function RangeBar({ data }: { data: PeerComparison }) {
  const { min, max, median } = data.stats;
  const span = max - min || 1;
  const pos = (v: number) => `${((v - min) / span) * 100}%`;
  const color = { below: "var(--mantine-color-orange-6)", in_line: "var(--mantine-color-green-6)", above: "var(--mantine-color-blue-6)", no_peers: "gray" }[data.position];

  return (
    <Box pos="relative" h={44} mx={8} aria-label={PEERS_TEXT.rangeLabel}>
      <Box pos="absolute" top={18} left={0} right={0} h={8} bg="gray.2" style={{ borderRadius: 4 }} />
      <Box
        pos="absolute"
        top={18}
        h={8}
        bg="green.1"
        style={{
          left: pos(Math.max(min, median * (1 - data.tolerancePct / 100))),
          width: `calc(${pos(Math.min(max, median * (1 + data.tolerancePct / 100)))} - ${pos(Math.max(min, median * (1 - data.tolerancePct / 100)))})`,
        }}
      />
      {data.peers.map((p) => (
        <Box key={p.id} pos="absolute" top={18} h={8} w={1} bg="gray.5" style={{ left: pos(p.amount) }} />
      ))}
      <Tooltip label={PEERS_TEXT.medianTooltip(formatMoney(median, data.currency))}>
        <Box pos="absolute" top={12} h={20} w={2} bg="dark.4" style={{ left: pos(median), transform: "translateX(-1px)" }} />
      </Tooltip>
      <Tooltip label={PEERS_TEXT.personTooltip(formatMoney(data.amount, data.currency))}>
        <Box
          pos="absolute"
          top={14}
          w={16}
          h={16}
          style={{ left: pos(data.amount), transform: "translateX(-8px)", borderRadius: "50%", background: color, border: "2px solid white", boxShadow: "0 0 0 1px rgba(0,0,0,.2)" }}
        />
      </Tooltip>
      <Text pos="absolute" top={30} left={0} size="xs" c="dimmed" className="num" mt={2}>
        {formatMoney(min, data.currency, { compact: true })}
      </Text>
      <Text pos="absolute" top={30} right={0} size="xs" c="dimmed" className="num" mt={2}>
        {formatMoney(max, data.currency, { compact: true })}
      </Text>
    </Box>
  );
}
