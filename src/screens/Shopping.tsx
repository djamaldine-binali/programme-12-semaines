import cocon from '../components/cocon.module.css'
import { ScreenHeader } from '../components/ScreenHeader'
import { meals, type ShoppingItem } from '../data/meals'
import {
  formatCheckedOn,
  formatEuros,
  itemTotalCents,
  pantryTotalCents,
  weeklyList,
  weeklyTotalCents,
} from '../lib/meals'
import { useAppState } from '../state/appStateContext'
import styles from './Meals.module.css'
import { ServingsChoice } from './ServingsChoice'

const backToKitchen = { label: 'Cuisine', href: '#/repas' }

function Source() {
  return (
    <p className={`${cocon.help} ${styles.after}`}>
      Prix relevés le {formatCheckedOn(meals.source.checked_on)} sur le site de l'{meals.source.store}. Les produits en
      vrac sont comptés à la pièce, au prix d'une pièce moyenne.
    </p>
  )
}

function Total({ cents }: { cents: number }) {
  return (
    <p className={`${cocon.stickyBar} ${styles.total}`}>
      <span>Total</span>
      <span>{formatEuros(cents)}</span>
    </p>
  )
}

function Items({ items }: { items: ShoppingItem[] }) {
  return (
    <ul className={cocon.list}>
      {items.map((item) => (
        <li key={`${item.product}-${item.pack}`} className={`${cocon.row} ${styles.item}`}>
          <span>
            <span className={cocon.rowTitle}>{item.product}</span>
            <span className={cocon.rowDetail}>
              {item.pack}
              {item.quantity > 1 && ` × ${item.quantity}`}
            </span>
          </span>
          <span className={styles.price}>{formatEuros(itemTotalCents(item))}</span>
        </li>
      ))}
    </ul>
  )
}

export function Pantry() {
  return (
    <>
      <ScreenHeader back={backToKitchen} title="Le placard">
        <p className={`${cocon.soft} ${styles.lead}`}>
          À acheter une fois&nbsp;: ça sert pour plusieurs recettes et ça dure plusieurs semaines. Le sel et le poivre
          ne sont pas comptés.
        </p>
      </ScreenHeader>
      <div className={cocon.sheet}>
        <Items items={meals.pantry.map((item) => ({ ...item, quantity: 1 }))} />
        <Source />
        <Total cents={pantryTotalCents()} />
      </div>
    </>
  )
}

export function Shopping() {
  const { state } = useAppState()
  const list = weeklyList(state.settings.servings)

  return (
    <>
      <ScreenHeader back={backToKitchen} title="Courses de la semaine" />
      <div className={cocon.sheet}>
        <div className={cocon.section}>
          <ServingsChoice />
        </div>
        {list.sections.map((section, index) => (
          <section key={section.title} className={cocon.section} aria-labelledby={`aisle-${index}`}>
            <h2 id={`aisle-${index}`}>{section.title}</h2>
            <Items items={section.items} />
          </section>
        ))}
        <section className={cocon.section} aria-labelledby="tips-title">
          <h2 id="tips-title">Pour que tout tienne la semaine</h2>
          <ul className={cocon.list}>
            {meals.shopping.tips.map((tip) => (
              <li key={tip} className={cocon.row}>
                {tip}
              </li>
            ))}
          </ul>
        </section>
        {list.leftovers.length > 0 && (
          <section className={cocon.section} aria-labelledby="leftovers-title">
            <h2 id="leftovers-title">Ce qui te restera pour la semaine d'après</h2>
            <ul className={cocon.list}>
              {list.leftovers.map((leftover) => (
                <li key={leftover} className={cocon.row}>
                  {leftover}
                </li>
              ))}
            </ul>
          </section>
        )}
        <p className={`${cocon.help} ${styles.after}`}>
          Les épices, l'huile, le riz et les spaghetti sont dans la liste du placard.
        </p>
        <Source />
        <Total cents={weeklyTotalCents(list)} />
      </div>
    </>
  )
}
