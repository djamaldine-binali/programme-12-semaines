import type { ReactElement, ReactNode, SetStateAction } from 'react'

// No DOM in these tests: a screen is called as a plain function, with React's useState swapped for
// fakeUseState, and its handlers are read from the elements it returns. Child components never render.
// No runtime import from 'react' here: the test files mock it with this module.

let slots: unknown[] = []
let cursor = 0

export function fakeUseState<T>(initial: T | (() => T)): [T, (action: SetStateAction<T>) => void] {
  const index = cursor++
  if (index >= slots.length) slots.push(typeof initial === 'function' ? (initial as () => T)() : initial)
  const set = (action: SetStateAction<T>) => {
    slots[index] = typeof action === 'function' ? (action as (previous: T) => T)(slots[index] as T) : action
  }
  return [slots[index] as T, set]
}

export function resetScreen(): void {
  slots = []
  cursor = 0
}

export function renderScreen(screen: () => ReactNode): ReactNode {
  cursor = 0
  return screen()
}

export type Element = ReactElement<Record<string, unknown>>

function isElement(node: unknown): node is Element {
  return typeof node === 'object' && node !== null && 'props' in node && 'type' in node
}

export function findAll(node: ReactNode, match: (element: Element) => boolean): Element[] {
  if (Array.isArray(node)) return node.flatMap((child: ReactNode) => findAll(child, match))
  if (!isElement(node)) return []
  const inside = findAll(node.props.children as ReactNode, match)
  return match(node) ? [node, ...inside] : inside
}

export function findType(node: ReactNode, type: unknown): Element | undefined {
  return findAll(node, (element) => element.type === type)[0]
}

/** The text written in the returned elements, without the text of child components. */
export function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map((child: ReactNode) => textOf(child)).join('')
  if (isElement(node)) return textOf(node.props.children as ReactNode)
  return ''
}
