// Shows a salary with its USD value.
import { Stack, Text } from "@mantine/core";
import { formatMoney } from "../../utils/money";
import { COMMON_TEXT } from "../../constants/text/common.text";

export function MoneyCell({ amount, currency, amountUsd }: { amount: number; currency: string; amountUsd: number }) {
  return (
    <Stack gap={0} align="flex-end">
      <Text size="sm" className="num" fw={500}>
        {formatMoney(amount, currency)}
      </Text>
      {currency !== "USD" && (
        <Text size="xs" c="dimmed" className="num">
          {COMMON_TEXT.approx(formatMoney(amountUsd, "USD"))}
        </Text>
      )}
    </Stack>
  );
}
