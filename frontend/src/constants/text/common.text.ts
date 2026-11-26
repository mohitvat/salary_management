// Text used in many places.
export const COMMON_TEXT = {
  appName: "ACME Salaries",
  cancel: "Cancel",
  left: "Left",
  noValue: "—",
  approx: (amount: string) => `≈ ${amount}`,
  inCurrency: (currency: string) => `In ${currency}`,
  sortBy: (label: string) => `Sort by ${label}`,
  menu: "Menu",
  logOut: "Log out",
  nav: {
    employees: "Employees",
    insights: "Pay insights",
  },
  filters: {
    country: "Country",
    allCountries: "All countries",
    jobTitle: "Job title",
    allJobTitles: "All job titles",
    department: "Department",
    allDepartments: "All departments",
  },
  stats: {
    people: "People",
    lowest: "Lowest",
    median: "Median",
    average: "Average",
    highest: "Highest",
  },
  tenure: {
    months: (n: number) => `${n} mo`,
    years: (n: number) => `${n} ${n === 1 ? "yr" : "yrs"}`,
  },
  errors: {
    network: "Can't reach the server. Check your connection and try again.",
    requestFailed: (status: number) => `Request failed (${status})`,
  },
  serverWake: {
    wakingTitle: "Waking up the server…",
    wakingBody: "The app sleeps when nobody has used it for a while. This can take up to a minute, and only happens on the first visit.",
    downTitle: "The server isn't responding",
    downBody: "Please refresh the page in a minute. If it keeps happening, contact support.",
  },
};
