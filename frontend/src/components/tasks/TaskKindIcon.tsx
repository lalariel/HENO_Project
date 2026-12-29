import type { ManualTaskKind } from '../../types/task'

export function TaskKindIcon({ kind }: { kind: ManualTaskKind }) {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      {kind === 'execution' ? (
        <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>
      ) : (
        <><path d="M4 4v16h16M8 16v-4m4 4V8m4 8V5" /></>
      )}
    </svg>
  )
}
