// Types for dropdown options from the API.

export interface Lookups {
  countries: { code: string; name: string; currency: string; rateToUsd: number }[];
  jobTitles: string[];
  departments: string[];
  roles: { jobTitle: string; department: string }[];
}
