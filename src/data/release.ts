/**
 * What is open on the landing right now.
 *
 * All 100 AI employees are on the site: the AI Employees block is their periodic table, each with its
 * interface and its bar, and each has a page of its own. The ten department blocks are built and stay
 * hidden; open them here when they are wanted again.
 *
 * (No imports here: the validation scripts read this file directly.)
 */

/** Blocks besides the hero, the platform and the final block, which are always open. */
export const OPEN_BLOCKS = {
  /** the periodic table of 100 AI employees, with the chosen one's interface and bar */
  employees: true,
  /** the ten department blocks (Management, HR, …) */
  departments: false,
  /** custom use cases */
  custom: false,
  /** the cases, from the case base (src/data/content/cases) */
  cases: true,
  pricing: true,
}

/** Every AI employee is open. */
export const isEmployeeOpen = (n: number): boolean => n >= 1 && n <= 100
