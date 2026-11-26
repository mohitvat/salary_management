// Cache keys for API data.
export const queryKeys = {
  employees: ["employees"] as const,
  employeeList: (filters: object) => ["employees", filters] as const,
  employee: (id: string) => ["employee", id] as const,
  peers: ["peers"] as const,
  employeePeers: (id: string) => ["peers", id] as const,
  insights: ["insights"] as const,
  insightList: (filters: object) => ["insights", filters] as const,
  lookups: ["lookups"] as const,
  health: ["health"] as const,
};
