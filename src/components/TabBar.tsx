import { CalendarDays, CircleUserRound, CookingPot, Sun, type LucideIcon } from 'lucide-react'
import { activeTab, tabs, type TabId } from '../lib/navigation'
import styles from './TabBar.module.css'

const icons: Record<TabId, LucideIcon> = {
  today: Sun,
  sessions: CalendarDays,
  kitchen: CookingPot,
  me: CircleUserRound,
}

export function TabBar({ route }: { route: string }) {
  const current = activeTab(route)

  return (
    <nav className={styles.bar} aria-label="Navigation principale">
      <div className={styles.tabs}>
        {tabs.map((tab) => {
          const Icon = icons[tab.id]
          const active = tab.id === current
          return (
            <a key={tab.id} href={`#${tab.paths[0]}`} className={styles.tab} aria-current={active ? 'page' : undefined}>
              <Icon size={24} strokeWidth={active ? 2.4 : 1.8} aria-hidden="true" />
              <span>{tab.label}</span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}
