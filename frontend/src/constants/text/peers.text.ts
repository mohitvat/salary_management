// Text for the peer comparison card.
export const PEERS_TEXT = {
  title: "Compared with peers",
  subtitle: (jobTitle: string, country: string) => `Everyone currently working as ${jobTitle} in ${country}`,
  subtitleLoading: "Same job title, same country",
  position: {
    below: "Below peers",
    in_line: "In line with peers",
    above: "Above peers",
    no_peers: "No peers to compare",
  },
  noSalary: "No salary recorded yet.",
  onlyOne: (jobTitle: string, country: string) =>
    `This is the only ${jobTitle} in ${country}, so there is no one to compare with.`,
  summary: (amount: string, comparison: string, count: number, median: string, percentile: number, tolerance: number) =>
    `Paid **${amount}**, which is **${comparison}** of ${count} people (${median}). Higher than about ${percentile}% of them. “In line” means within ±${tolerance}% of the median.`,
  exactlyMedian: "exactly the median",
  fromMedian: (pct: string, above: boolean) => `${pct} ${above ? "above" : "below"} the median`,
  seeAll: (count: number) => `See all ${count} peers`,
  rangeLabel: "Salary range of peers",
  medianTooltip: (amount: string) => `Median ${amount}`,
  personTooltip: (amount: string) => `This person: ${amount}`,
};
