import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import cocon from '../components/cocon.module.css'
import { ScreenHeader } from '../components/ScreenHeader'
import { meals } from '../data/meals'
import { program } from '../data/program'
import { formatCheckedOn, formatEuros, pantryTotalCents, weeklyList, weeklyTotalCents } from '../lib/meals'
import { weekdayOf } from '../lib/schedule'
import { useToday } from '../lib/useToday'
import { useAppState } from '../state/appStateContext'
import styles from './Meals.module.css'
import { ServingsChoice } from './ServingsChoice'

const shortNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export function Meals() {
  const { state } = useAppState()
  const today = useToday()
  const todayIndex = weekdayOf(today)
  const [selectedIndex, setSelectedIndex] = useState(todayIndex)
  const mealDay = meals.days[selectedIndex]
  const servings = state.settings.servings

  return (
    <>
      <ScreenHeader title="Cuisine">
        <p className={`${cocon.soft} ${styles.lead}`}>
          Des plats que tu aimes, cuits au four ou à l'airfryer plutôt que frits, avec des légumes et des protéines à
          chaque repas. Rien n'est interdit&nbsp;: mange à ta faim, et si tu as encore faim, ajoute des légumes, un
          fruit ou un yaourt.
        </p>
      </ScreenHeader>

      <div className={cocon.sheet}>
        <div className={`${cocon.section} ${cocon.stack}`}>
          <ServingsChoice />
          <div className={`${cocon.segmented} ${styles.days}`} role="group" aria-label="Jour de la semaine">
            {meals.days.map((candidate, index) => (
              <button
                key={candidate.day}
                type="button"
                className={`${cocon.segment} ${styles.day}`}
                aria-pressed={index === selectedIndex}
                data-today={index === todayIndex || undefined}
                onClick={() => setSelectedIndex(index)}
              >
                <span aria-hidden="true">{shortNames[index]}</span>
                <span className="visually-hidden">
                  {candidate.day}
                  {index === todayIndex && ", aujourd'hui"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <section className={cocon.section} aria-labelledby="day-title">
          <h2 id="day-title" className={styles.dayTitle}>
            {mealDay.day}
            {selectedIndex === todayIndex && <span className={styles.todayTag}> aujourd'hui</span>}
          </h2>
          <p className={`${cocon.muted} ${styles.why}`}>{mealDay.why}</p>
          <ul className={cocon.list}>
            {mealDay.meals.map((meal) => {
              const recipe = meals.recipes[meal.recipe]
              return (
                <li key={meal.slot}>
                  <a href={`#/repas/recette/${meal.recipe}`} className={cocon.rowLink}>
                    <span className={cocon.thumb}>{recipe.minutes}&nbsp;min</span>
                    <span className={cocon.rowText}>
                      <span className={styles.slot}>{meal.slot}</span>
                      <span className={cocon.rowTitle}>{recipe.title}</span>
                      {meal.note && <span className={cocon.rowDetail}>{meal.note}</span>}
                    </span>
                    <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
                  </a>
                </li>
              )
            })}
            {mealDay.prep && (
              <li>
                <a href={`#/repas/recette/${mealDay.prep}`} className={cocon.rowLink}>
                  <span className={cocon.thumb} aria-hidden="true">
                    —
                  </span>
                  <span className={cocon.rowText}>
                    <span className={styles.slot}>À préparer aussi</span>
                    <span className={cocon.rowTitle}>{meals.recipes[mealDay.prep].title}</span>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
                </a>
              </li>
            )}
          </ul>
        </section>

        <section className={`${cocon.section} ${cocon.stack}`} aria-labelledby="shopping-title">
          <h2 id="shopping-title">Courses</h2>
          <p className={cocon.soft}>
            Environ <strong className={styles.amount}>{formatEuros(weeklyTotalCents(weeklyList(servings)))}</strong> la
            semaine, <strong className={styles.amount}>{formatEuros(pantryTotalCents())}</strong> de placard une seule
            fois.
          </p>
          <a href="#/repas/courses" className={`${cocon.button} ${cocon.primary} ${cocon.block}`}>
            Voir la liste de courses
          </a>
          <a href="#/repas/placard" className={cocon.rowLink}>
            <span className={cocon.rowText}>
              <span className={cocon.rowTitle}>Le placard</span>
              <span className={cocon.rowDetail}>À acheter une fois, ça dure plusieurs semaines.</span>
            </span>
            <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
          </a>
          <p className={cocon.help}>
            Prix relevés le {formatCheckedOn(meals.source.checked_on)} sur le site de l'{meals.source.store}. Ils
            bougent avec les promos&nbsp;: prends les totaux comme un ordre d'idée.
          </p>
        </section>

        <section className={cocon.section} aria-labelledby="food-title">
          <h2 id="food-title">Bien manger, simplement</h2>
          <ul className={cocon.list}>
            {program.nutrition.map((tip) => (
              <li key={tip.title} className={cocon.row}>
                <p className={cocon.rowTitle}>{tip.title}</p>
                <p className={cocon.soft}>{tip.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
