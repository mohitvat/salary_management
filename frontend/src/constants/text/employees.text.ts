// Text for the employee list page.
export const EMPLOYEES_TEXT = {
  title: "Employees",
  count: (total: number, former: boolean, filtered: boolean) =>
    `${total.toLocaleString()} ${former ? "former " : ""}employees${filtered ? " match" : ""}`,
  addButton: "Add employee",
  searchLabel: "Search",
  searchPlaceholder: "Name, email or EMP-code",
  status: {
    active: "Current",
    left: "Left",
    all: "All",
  },
  clearFilters: "Clear filters",
  loadError: "Couldn't load employees",
  columns: {
    name: "Name",
    jobTitle: "Job title",
    department: "Department",
    country: "Country",
    hired: "Hired",
    salary: "Salary (yearly)",
  },
  noResults: "No employees match these filters.",
  showing: (from: number, to: number, total: number) =>
    `Showing ${from.toLocaleString()}–${to.toLocaleString()} of ${total.toLocaleString()}`,
};
