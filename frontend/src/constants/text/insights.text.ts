// Text for the pay insights page.
export const INSIGHTS_TEXT = {
  title: "Pay insights",
  subtitle: "What we pay current employees, by country and job title. Pick a country and a job title for a quick answer.",
  currency: {
    local: "Local currency",
    usd: "USD",
  },
  summary: (count: number, jobTitle: string, country: string, median: string, medianUsd: string | null) =>
    `We pay **${count}** ${count === 1 ? "person" : "people"} as **${jobTitle}** in **${country}**. A typical salary (median) is **${median}** a year${medianUsd ? ` (≈ ${medianUsd})` : ""}.`,
  medianNote: "Median is the middle salary. It is shown next to the average because a few very high salaries can pull the average up.",
  nobody: (jobTitle: string, country: string) => `Nobody currently works as ${jobTitle} in ${country}.`,
  chartByCountry: {
    title: (jobTitle: string) => `Median ${jobTitle} salary by country`,
    note: "In USD at fixed rates, so countries can be compared.",
  },
  chartByJobTitle: {
    title: (country: string) => `Median salary by job title in ${country}`,
    note: (currency: string) => `In ${currency}.`,
  },
  chartTooltip: (amount: string, people: number) => `${amount} (${people} people)`,
  tip: "Tip: pick a job title to compare countries, or a country to compare job titles.",
  groupCount: (groups: number, people: number) =>
    `${groups} ${groups === 1 ? "group" : "groups"} · ${people.toLocaleString()} people`,
  rowHint: "Click a row to see those employees.",
  noResults: "No current employees match these filters.",
};
