// Form to give a raise.
import { useEffect } from "react";
import { Alert, Autocomplete, Button, Group, Modal, NumberInput, Paper, SimpleGrid, Stack, Text, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { useAddSalary } from "../../hooks/useEmployees";
import { ApiError } from "../../services/apiClient";
import { fieldErrors } from "../../utils/formErrors";
import { currencySymbol, formatMoney, formatPct, toMajor, toMinor } from "../../utils/money";
import { formatDate, todayIso } from "../../utils/dates";
import type { EmployeeDetail } from "../../types/employee.types";
import { COMMON_TEXT } from "../../constants/text/common.text";
import { RAISE_TEXT } from "../../constants/text/raise.text";
import { RichText } from "../common/RichText";

interface Values {
  amount: number | string;
  percent: number | string;
  effectiveFrom: string;
  reason: string;
}

export function RaiseModal({ opened, onClose, employee }: { opened: boolean; onClose: () => void; employee: EmployeeDetail }) {
  const add = useAddSalary(employee.id);
  const current = employee.currentSalary;
  const currency = employee.countryCurrency;
  const currentMajor = current ? toMajor(current.amount) : 0;

  const form = useForm<Values>({
    initialValues: { amount: "", percent: "", effectiveFrom: todayIso(), reason: RAISE_TEXT.defaultReason },
    validate: {
      amount: (v) => (Number(v) > 0 ? null : RAISE_TEXT.errors.amount),
      effectiveFrom: (v) => {
        if (!v) return RAISE_TEXT.errors.dateRequired;
        if (v > todayIso()) return RAISE_TEXT.errors.dateFuture;
        if (current?.effectiveFrom && v <= current.effectiveFrom)
          return RAISE_TEXT.errors.dateNotAfterCurrent(formatDate(current.effectiveFrom));
        return null;
      },
      reason: (v) => (v.trim() ? null : RAISE_TEXT.errors.reason),
    },
  });

  useEffect(() => {
    if (opened) {
      add.reset();
      form.setValues({ amount: "", percent: "", effectiveFrom: todayIso(), reason: RAISE_TEXT.defaultReason });
      form.clearErrors();
    }
  }, [opened]);

  const newMajor = Number(form.values.amount) || 0;
  const changePct = currentMajor && newMajor ? ((newMajor - currentMajor) / currentMajor) * 100 : null;

  async function submit(v: Values) {
    try {
      await add.mutateAsync({
        amount: toMinor(Number(v.amount)),
        currency,
        effectiveFrom: v.effectiveFrom,
        reason: v.reason.trim(),
      });
      notifications.show({ color: "green", message: RAISE_TEXT.saved(employee.fullName) });
      onClose();
    } catch (err) {
      form.setErrors(fieldErrors(err));
    }
  }

  const error = add.error instanceof ApiError ? add.error : null;
  const errorFields = new Set(Object.keys(form.errors));

  return (
    <Modal opened={opened} onClose={onClose} title={RAISE_TEXT.title(employee.fullName)} size="lg">
      <form onSubmit={form.onSubmit(submit)} noValidate>
        <Stack>
          {error && error.fields.some((f) => !errorFields.has(f.field)) && <Alert color="red">{error.message}</Alert>}
          <Text size="sm" c="dimmed">
            <RichText>
              {RAISE_TEXT.current(formatMoney(current?.amount, currency), current?.effectiveFrom ? formatDate(current.effectiveFrom) : null)}
            </RichText>
          </Text>
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <NumberInput
              label={RAISE_TEXT.raise}
              suffix="%"
              decimalScale={2}
              hideControls
              placeholder={RAISE_TEXT.raisePlaceholder}
              {...form.getInputProps("percent")}
              onChange={(p) => {
                form.setFieldValue("percent", p);
                if (p !== "" && currentMajor) form.setFieldValue("amount", Math.round(currentMajor * (1 + Number(p) / 100)));
              }}
            />
            <NumberInput
              label={RAISE_TEXT.newSalary}
              withAsterisk
              data-autofocus
              prefix={`${currencySymbol(currency)} `}
              thousandSeparator=","
              thousandsGroupStyle={currency === "INR" ? "lakh" : "thousand"}
              decimalScale={2}
              min={0}
              hideControls
              description={COMMON_TEXT.inCurrency(currency)}
              {...form.getInputProps("amount")}
              onChange={(a) => {
                form.setFieldValue("amount", a);
                form.setFieldValue("percent", a !== "" && currentMajor ? Number((((Number(a) - currentMajor) / currentMajor) * 100).toFixed(2)) : "");
              }}
            />
            <TextInput label={RAISE_TEXT.startsOn} type="date" withAsterisk max={todayIso()} {...form.getInputProps("effectiveFrom")} />
            <Autocomplete label={RAISE_TEXT.reason} withAsterisk data={RAISE_TEXT.reasons} {...form.getInputProps("reason")} />
          </SimpleGrid>

          {changePct !== null && (
            <Paper withBorder p="sm" radius="md" bg={changePct < 0 ? "red.0" : "gray.0"}>
              <Text size="sm" className="num">
                <RichText>{RAISE_TEXT.preview(formatMoney(current?.amount, currency), formatMoney(toMinor(newMajor), currency), formatPct(changePct))}</RichText>
                {changePct < 0 && RAISE_TEXT.payCut}
              </Text>
            </Paper>
          )}

          <Group justify="flex-end">
            <Button variant="default" onClick={onClose}>
              {COMMON_TEXT.cancel}
            </Button>
            <Button type="submit" loading={add.isPending}>
              {RAISE_TEXT.submit}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
