import { ChevronRight } from 'lucide-react'
import cocon from '../components/cocon.module.css'
import { Diagram } from '../components/Diagram'
import { ScreenHeader } from '../components/ScreenHeader'
import { program } from '../data/program'
import { appearancesOf, describeMonths, exercisesByGroup } from '../lib/library'

export function Library() {
  return (
    <>
      <ScreenHeader
        back={{ label: 'Séances', href: '#/programme' }}
        title="Les fiches"
        subtitle="En gris la position de départ, en noir l'arrivée."
      />

      <div className={cocon.sheet}>
        {exercisesByGroup().map(({ group, ids }, index) => (
          <section key={group} className={cocon.section} aria-labelledby={`group-${index}`}>
            <h2 id={`group-${index}`}>{group}</h2>
            <ul className={cocon.list}>
              {ids.map((id) => {
                const exercise = program.exercises[id]
                return (
                  <li key={id}>
                    <a href={`#/bibliotheque/${id}`} className={cocon.rowLink}>
                      <Diagram exercise={exercise} size="thumb" />
                      <span className={cocon.rowText}>
                        <span className={cocon.rowTitle}>{exercise.name}</span>
                        <span className={cocon.rowDetail}>
                          {appearancesOf(id)
                            .map((appearance) => `${appearance.place}, ${describeMonths(appearance.months)}`)
                            .join(' · ') || 'Version plus dure'}
                        </span>
                      </span>
                      <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
                    </a>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
