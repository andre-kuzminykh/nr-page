/**
 * The cases on the Cases block: they come from the case base (src/data/content/cases, ten for each AI
 * employee — see docs/CONTENT-GUIDE.md). A card is the case's title over a drawn picture; it opens the
 * case's own page. The picture follows the AI employee's department, and its colour runs violet → pink → orange.
 */
import { DEPARTMENTS } from './departments'

export type Art = 'knowledge' | 'calls' | 'leads' | 'report' | 'graph' | 'ring'
export type Tone = 'violet' | 'pink' | 'orange'

export interface CaseCardData {
  id: string
  /** the AI employee (1–100) */
  n: number
  title: string
  industry?: string
}

/** One motif per department: what its work looks like. */
const ART: Art[] = ['knowledge', 'graph', 'ring', 'calls', 'leads', 'calls', 'report', 'graph', 'report', 'ring']
const TONES: Tone[] = ['violet', 'pink', 'orange']

export const artOf = (n: number): Art => ART[Math.floor((n - 1) / 10)] ?? 'knowledge'
export const toneOf = (i: number): Tone => TONES[i % TONES.length]
export const symbolOf = (n: number): string => DEPARTMENTS[Math.floor((n - 1) / 10)]?.members[(n - 1) % 10]?.symbol ?? 'Nr'
