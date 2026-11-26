// Text for the give raise form.
export const RAISE_TEXT = {
  title: (name: string) => `Change salary: ${name}`,
  current: (amount: string, since: string | null) =>
    `Current salary: **${amount}** a year${since ? ` since ${since}` : ""}. The old amount stays in the history.`,
  raise: "Raise",
  raisePlaceholder: "e.g. 5",
  newSalary: "New yearly salary",
  startsOn: "Starts on",
  reason: "Reason",
  reasons: ["Annual raise", "Promotion", "Market adjustment", "Correction"],
  defaultReason: "Annual raise",
  preview: (from: string, to: string, pct: string) => `${from} → **${to}** (${pct})`,
  payCut: " — this is a pay cut.",
  submit: "Save new salary",
  saved: (name: string) => `New salary saved for ${name}.`,
  errors: {
    amount: "Enter the new yearly salary.",
    dateRequired: "Pick the date the new salary starts.",
    dateFuture: "Salary changes cannot be dated in the future.",
    dateNotAfterCurrent: (date: string) => `Must be after the current salary started (${date}).`,
    reason: "Give a reason, e.g. Annual raise.",
  },
};
