import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import cocon from './cocon.module.css'

/** A fixed parent, named after it, or the previous screen in history, whatever it was. */
export type Back = { label: string; href: string } | { onClick: () => void }

export function BackButton({ back }: { back: Back }) {
  const icon = <ChevronLeft size={22} aria-hidden="true" />
  if ('href' in back) {
    return (
      <a href={back.href} className={cocon.back} aria-label={`Retour à ${back.label}`}>
        {icon}
      </a>
    )
  }
  return (
    <button type="button" className={cocon.back} aria-label="Retour" onClick={back.onClick}>
      {icon}
    </button>
  )
}

interface ScreenHeaderProps {
  title: ReactNode
  eyebrow?: ReactNode
  subtitle?: ReactNode
  /** A child screen starts with a round back button to its parent. */
  back?: Back
  className?: string
  children?: ReactNode
}

export function ScreenHeader({ title, eyebrow, subtitle, back, className, children }: ScreenHeaderProps) {
  return (
    <header className={className ? `${cocon.header} ${className}` : cocon.header}>
      {back && <BackButton back={back} />}
      {eyebrow && <p className={cocon.eyebrow}>{eyebrow}</p>}
      <h1 className={back ? cocon.childTitle : undefined}>{title}</h1>
      {subtitle && <p className={cocon.subtitle}>{subtitle}</p>}
      {children}
    </header>
  )
}
