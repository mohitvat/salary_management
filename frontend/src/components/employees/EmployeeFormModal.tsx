// Form to add or edit an employee.
import { useEffect } from "react";
import { Alert, Autocomplete, Button, Divider, Group, Modal, NumberInput, Select, SimpleGrid, Stack, Text, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { useCreateEmployee, useUpdateEmployee } from "../../hooks/useEmployees";
import { useLookups } from "../../hooks/useLookups";
import { ApiError } from "../../services/apiClient";
import { todayIso } from "../../utils/dates";
import { fieldErrors } from "../../utils/formErrors";
import { currencySymbol, toMinor } from "../../utils/money";
import type { EmployeeDetail } from "../../types/employee.types";
import { COMMON_TEXT } from "../../constants/text/common.text";
import { EMPLOYEE_FORM_TEXT } from "../../constants/text/employeeForm.text";

interface Values {
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  countryCode: string;
  hireDate: string;
  salary: number | string;
  effectiveFrom: string;
  reason: string;
}

const required = (message: string) => (v: unknown) => (String(v ?? "").trim() ? null : message);

export function EmployeeFormModal({
  opened,
  onClose,
  onSaved,
  employee,
}: {
  opened: boolean;
  onClose: () => void;
  onSaved?: (e: EmployeeDetail) => void;
  employee?: EmployeeDetail;
}) {
  const editing = Boolean(employee);
  const lookups = useLookups();
  const create = useCreateEmployee();
  const update = useUpdateEmployee(employee?.id ?? "");
  const mutation = editing ? update : create;

  const form = useForm<Values>({
    initialValues: emptyValues(),
    validate: {
      fullName: required(EMPLOYEE_FORM_TEXT.errors.name),
      email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? null : EMPLOYEE_FORM_TEXT.errors.email),
      jobTitle: required(EMPLOYEE_FORM_TEXT.errors.jobTitle),
      department: required(EMPLOYEE_FORM_TEXT.errors.department),
      countryCode: required(EMPLOYEE_FORM_TEXT.errors.country),
      hireDate: (v) => (!v ? EMPLOYEE_FORM_TEXT.errors.hireDateRequired : v > todayIso() ? EMPLOYEE_FORM_TEXT.errors.hireDateFuture : null),
      salary: (v, values) =>
        needsSalary(values) && !(Number(v) > 0) ? EMPLOYEE_FORM_TEXT.errors.salary : null,
      effectiveFrom: (v, values) => (movingCountry(values) && !v ? EMPLOYEE_FORM_TEXT.errors.effectiveFrom : null),
    },
  });

  function movingCountry(v: Values) {
    return editing && v.countryCode !== employee!.countryCode;
  }
  function needsSalary(v: Values) {
    return !editing || movingCountry(v);
  }

  useEffect(() => {
    if (!opened) return;
    mutation.reset();
    form.setValues(
      employee
        ? {
            ...emptyValues(),
            fullName: employee.fullName,
            email: employee.email,
            jobTitle: employee.jobTitle,
            department: employee.department,
            countryCode: employee.countryCode,
            hireDate: employee.hireDate,
          }
        : emptyValues(),
    );
    form.resetDirty();
    form.clearErrors();
  }, [opened, employee?.id]);

  const country = lookups.data?.countries.find((c) => c.code === form.values.countryCode);
  const currency = country?.currency;

  async function submit(v: Values) {
    const base = {
      fullName: v.fullName.trim(),
      email: v.email.trim(),
      jobTitle: v.jobTitle.trim(),
      department: v.department.trim(),
      countryCode: v.countryCode,
      hireDate: v.hireDate,
    };
    let body: Record<string, unknown>;
    if (!editing) {
      body = { ...base, salary: { amount: toMinor(Number(v.salary)), currency } };
    } else {
      body = Object.fromEntries(
        Object.entries(base).filter(([k, val]) => val !== (employee as unknown as Record<string, unknown>)[k]),
      );
      if (movingCountry(v)) {
        body.salary = {
          amount: toMinor(Number(v.salary)),
          currency,
          effectiveFrom: v.effectiveFrom,
          reason: v.reason.trim() || EMPLOYEE_FORM_TEXT.movedTo(country?.name ?? ""),
        };
      }
      if (Object.keys(body).length === 0) {
        onClose();
        return;
      }
    }

    try {
      const saved = await mutation.mutateAsync(body);
      notifications.show({ color: "green", message: editing ? EMPLOYEE_FORM_TEXT.saved : EMPLOYEE_FORM_TEXT.added(saved.fullName) });
      onClose();
      onSaved?.(saved);
    } catch (err) {
      form.setErrors(
        fieldErrors(err, {
          "salary.amount": "salary",
          "salary.currency": "salary",
          "salary.effectiveFrom": "effectiveFrom",
          "salary.reason": "reason",
        }),
      );
    }
  }

  const error = mutation.error instanceof ApiError ? mutation.error : null;

  return (
    <Modal opened={opened} onClose={onClose} title={editing ? EMPLOYEE_FORM_TEXT.editTitle(employee!.fullName) : EMPLOYEE_FORM_TEXT.addTitle} size="lg">
      <form onSubmit={form.onSubmit(submit)} noValidate>
        <Stack>
          {error && error.fields.length === 0 && <Alert color="red">{error.message}</Alert>}
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput label={EMPLOYEE_FORM_TEXT.fields.fullName} withAsterisk data-autofocus {...form.getInputProps("fullName")} />
            <TextInput label={EMPLOYEE_FORM_TEXT.fields.email} type="email" withAsterisk {...form.getInputProps("email")} />
            <Autocomplete
              label={EMPLOYEE_FORM_TEXT.fields.jobTitle}
              withAsterisk
              data={lookups.data?.jobTitles ?? []}
              {...form.getInputProps("jobTitle")}
              onChange={(v) => {
                form.setFieldValue("jobTitle", v);
                const role = lookups.data?.roles.find((r) => r.jobTitle === v);
                if (role && !form.values.department) form.setFieldValue("department", role.department);
              }}
            />
            <Autocomplete
              label={EMPLOYEE_FORM_TEXT.fields.department}
              withAsterisk
              data={lookups.data?.departments ?? []}
              {...form.getInputProps("department")}
            />
            <Select
              label={EMPLOYEE_FORM_TEXT.fields.country}
              withAsterisk
              searchable
              data={lookups.data?.countries.map((c) => ({ value: c.code, label: EMPLOYEE_FORM_TEXT.countryOption(c.name, c.currency) })) ?? []}
              {...form.getInputProps("countryCode")}
            />
            <TextInput label={EMPLOYEE_FORM_TEXT.fields.hireDate} type="date" withAsterisk max={todayIso()} {...form.getInputProps("hireDate")} />
          </SimpleGrid>

          {editing && movingCountry(form.values) && (
            <>
              <Divider label={EMPLOYEE_FORM_TEXT.moveDivider} labelPosition="left" />
              <Text size="sm" c="dimmed">
                {EMPLOYEE_FORM_TEXT.moveHelp(country?.name ?? EMPLOYEE_FORM_TEXT.anotherCountry, currency ?? "")}
              </Text>
            </>
          )}

          {needsSalary(form.values) && (
            <SimpleGrid cols={{ base: 1, sm: editing ? 3 : 2 }}>
              <NumberInput
                label={editing ? EMPLOYEE_FORM_TEXT.fields.newSalary : EMPLOYEE_FORM_TEXT.fields.startingSalary}
                withAsterisk
                disabled={!currency}
                placeholder={currency ? undefined : EMPLOYEE_FORM_TEXT.pickCountryFirst}
                prefix={currency ? `${currencySymbol(currency)} ` : undefined}
                thousandSeparator=","
                thousandsGroupStyle={currency === "INR" ? "lakh" : "thousand"}
                decimalScale={2}
                min={0}
                hideControls
                description={currency ? COMMON_TEXT.inCurrency(currency) : undefined}
                {...form.getInputProps("salary")}
              />
              {editing && (
                <>
                  <TextInput label={EMPLOYEE_FORM_TEXT.fields.startsOn} type="date" withAsterisk max={todayIso()} {...form.getInputProps("effectiveFrom")} />
                  <TextInput label={EMPLOYEE_FORM_TEXT.fields.reason} placeholder={EMPLOYEE_FORM_TEXT.movedTo(country?.name ?? "")} {...form.getInputProps("reason")} />
                </>
              )}
            </SimpleGrid>
          )}

          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose}>
              {COMMON_TEXT.cancel}
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              {editing ? EMPLOYEE_FORM_TEXT.submitEdit : EMPLOYEE_FORM_TEXT.submitAdd}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}

function emptyValues(): Values {
  return {
    fullName: "",
    email: "",
    jobTitle: "",
    department: "",
    countryCode: "",
    hireDate: todayIso(),
    salary: "",
    effectiveFrom: todayIso(),
    reason: "",
  };
}
