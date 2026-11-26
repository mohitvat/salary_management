// Text for one employee's page.
export const EMPLOYEE_DETAIL_TEXT = {
  back: "All employees",
  loadError: "Couldn't load this employee",
  giveRaise: "Give raise",
  edit: "Edit",
  markLeft: "Mark as left",
  markActive: "Mark as active",
  markedLeft: (name: string) => `${name} is marked as left.`,
  markedActive: (name: string) => `${name} is active again.`,
  currentSalary: "Current yearly salary",
  atFixedRate: (usd: string) => `≈ ${usd} at the fixed rate`,
  since: (date: string) => `Since ${date}`,
  details: {
    employeeId: "Employee ID",
    email: "Email",
    country: "Country",
    department: "Department",
    hired: "Hired",
    withCompany: "With ACME",
  },
  leaveConfirm: {
    title: (name: string) => `Mark ${name} as left?`,
    body: "They will be hidden from the employee list and left out of pay insights. Their record and salary history are kept, and you can mark them as active again.",
    confirm: "Mark as left",
  },
};
