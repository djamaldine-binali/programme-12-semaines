import { ChevronRight } from 'lucide-react'
import cocon from '../components/cocon.module.css'
import { activityInfo } from '../lib/activities'
import { isDeloadWeek, type Activity } from '../lib/schedule'
import { useAppState } from '../state/appStateContext'

export function OtherSessions({ week }: { week: number }) {
  const { state } = useAppState()
  const activities: Activity[] = [
    'renfo_A',
    'renfo_B',
    'course',
    isDeloadWeek(week) ? 'marche_longue' : 'fractionne',
    'posture_ou_repos',
  ]
  const links = [
    ...activities.map((activity) => {
      const info = activityInfo(activity, week, state.runShift)
      const title = activity === 'posture_ou_repos' ? 'Routine posture' : info.title
      return { title, path: info.path }
    }),
    { title: 'Étirements', path: '/routine/etirements' },
  ]

  return (
    <ul className={cocon.list}>
      {links.map((link) => (
        <li key={link.path + link.title}>
          <a href={`#${link.path}`} className={cocon.rowLink}>
            <span className={`${cocon.rowText} ${cocon.rowTitle}`}>{link.title}</span>
            <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
          </a>
        </li>
      ))}
    </ul>
  )
}
