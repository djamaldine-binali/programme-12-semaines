import cocon from '../components/cocon.module.css'
import { Diagram } from '../components/Diagram'
import { BackButton, ScreenHeader } from '../components/ScreenHeader'
import { VideoFacade } from '../components/VideoFacade'
import { program } from '../data/program'
import { appearancesOf, describeMonths } from '../lib/library'
import { goBack } from '../lib/router'

// A sheet opens from Sessions or from the library: go back to whichever it was.
const back = { onClick: () => goBack('/bibliotheque') }

export function ExerciseSheet({ id }: { id: string }) {
  if (!Object.hasOwn(program.exercises, id)) {
    return (
      <>
        <ScreenHeader back={back} title="Fiche introuvable" />
        <div className={cocon.sheet}>
          <a href="#/bibliotheque" className={cocon.button}>
            Voir toutes les fiches
          </a>
        </div>
      </>
    )
  }

  const exercise = program.exercises[id]
  const appearances = appearancesOf(id)
  return (
    <>
      <header className={cocon.header}>
        <BackButton back={back} />
        <Diagram exercise={exercise} size="large" />
      </header>

      <article className={cocon.sheet}>
        <div className={`${cocon.section} ${cocon.stack}`}>
          <h1 className={cocon.childTitle}>{exercise.name}</h1>
          <p className={cocon.soft}>{exercise.cue}</p>
          <VideoFacade exercise={exercise} />
        </div>

        <section className={cocon.section} aria-labelledby="where-title">
          <h2 id="where-title">Dans le programme</h2>
          {appearances.length === 0 ? (
            <p className={cocon.soft}>
              Pas pour l'instant. Tu peux le faire en plus si tu en as envie, ou quand un exercice du programme devient
              facile.
            </p>
          ) : (
            <ul className={cocon.list}>
              {appearances.map((appearance) => (
                <li key={appearance.place} className={cocon.row}>
                  <p className={cocon.rowTitle}>
                    {appearance.place}, {describeMonths(appearance.months)}
                  </p>
                  {appearance.doses.map((dose) => (
                    <p key={dose} className={cocon.muted}>
                      {dose}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </section>
      </article>
    </>
  )
}
