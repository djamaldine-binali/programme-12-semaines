import type { ReactNode } from 'react'
import cocon from './cocon.module.css'
import layout from './sessionLayout.module.css'

export function SessionSheet({ children }: { children: ReactNode }) {
  return <div className={`${cocon.sheet} ${cocon.sessionSheet} ${layout.sheet}`}>{children}</div>
}
