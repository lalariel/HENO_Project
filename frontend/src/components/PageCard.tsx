import type { ReactNode } from 'react'
import { Button } from './ui'
import { CompassIcon, TargetIcon, CreateIcon } from './layout/Sidebar/SidebarIcons'

type PageProps = {
  mode: 'mine' | 'discover' | 'create'
  onAction?: () => void
  filters?: ReactNode
  children: ReactNode
  busy?: boolean
}

const pages = {
  mine: { icon: TargetIcon, title: 'האתגרים שלי', text: 'כל האתגרים שיצרת, במקום אחד.' },
  discover: { icon: CompassIcon, title: 'גילוי אתגרים', text: 'כאן מתחיל החיפוש אחר האתגר הבא שלך.' },
  create: { icon: CreateIcon, title: 'יצירת אתגר', text: 'בחרו מטרה, קבעו קצב וצאו לדרך.' },
}

function PageHeader({mode, onAction, busy}: Omit<PageProps, 'children' | 'filters'>) {
  const {icon: Icon, title, text} = pages[mode]
  return (
    <header className="ct-heading">
      <div className="ct-title">
        <span className="ct-symbol"><Icon /></span>
        <div><h1 id="ct-title">{title}</h1><p>{text}</p></div>
      </div>
      {mode !== 'create' && onAction && (
        <Button type="button" variant="primary" onClick={onAction} disabled={busy}>
          ＋ יצירת אתגר חדש
        </Button>
      )}
    </header>
  )
}

export default function PageCard({ mode, onAction, filters, children, busy }: PageProps) {
  return (
    <section className={'ct-page ct-' + mode} aria-labelledby="ct-title" data-modal-card>
      <PageHeader mode={mode} onAction={onAction} busy={busy} />
      {filters}
      {children}
    </section>
  )
}
