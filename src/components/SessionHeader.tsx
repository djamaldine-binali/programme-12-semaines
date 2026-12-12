import { X } from 'lucide-react'
import { useState } from 'react'
import { goBack } from '../lib/router'
import { useLeaveGuard } from '../lib/useLeaveGuard'
import { ConfirmDialog } from './ConfirmDialog'
import styles from './SessionHeader.module.css'

interface SessionHeaderProps {
  title: string
  progress?: string
  /** Ask before leaving when something would be lost. */
  confirmQuit: boolean
  /** One segment per exercise, filled up to the current one. */
  segments?: { count: number; current: number }
}

export function SessionHeader({ title, progress, confirmQuit, segments }: SessionHeaderProps) {
  const [asking, setAsking] = useState(false)
  const leave = useLeaveGuard(confirmQuit, () => setAsking(true))

  return (
    <header>
      <div className={styles.bar}>
        <button
          type="button"
          className={styles.quit}
          aria-label="Quitter la séance"
          onClick={() => (confirmQuit ? setAsking(true) : goBack())}
        >
          <X size={22} aria-hidden="true" />
        </button>
        <p className={styles.title}>{title}</p>
        <p className={styles.progress}>{progress}</p>
      </div>
      {segments && (
        <ol className={styles.segments} aria-hidden="true">
          {Array.from({ length: segments.count }, (_, index) => (
            <li key={index} data-reached={index <= segments.current || undefined} />
          ))}
        </ol>
      )}
      <ConfirmDialog
        open={asking}
        title="Quitter la séance ?"
        message="Elle ne sera pas enregistrée comme faite."
        confirmLabel="Quitter"
        cancelLabel="Continuer"
        onConfirm={leave}
        onCancel={() => setAsking(false)}
      />
    </header>
  )
}
