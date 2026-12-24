/**
 * Where each skill sits in the window of "How I ship". "#" is a pane with a skill and "."
 * is plain shell. A stage's skills fill its "#" panes from left to right, row by row.
 */

/** Wide screens: one window, with the stages side by side. */
export const wide: string[][] = [
  ['##.', '.##', '###', '##.', '.##'],
  ['####.', '#####', '##.##', '#####', '.####'],
  ['.', '#', '#', '.', '#'],
  ['#.', '##', '##', '##', '.#'],
  ['#', '#', '.', '#', '#'],
]

/** Phones and tablets: the window shows one stage at a time. */
export const narrow: string[][] = [
  ['.##.', '#.#.', '.#.#', '##..', '.#.#', '#...'],
  ['####', '###.', '####', '.###', '####', '####'],
  ['....', '.#..', '..#.', '.#..', '....', '....'],
  ['....', '#.#.', '.#.#', '#.#.', '.#.#', '....'],
  ['....', '.#..', '...#', '#...', '..#.', '....'],
]

/** The [column, row] of every "#", in reading order. */
export function panes(pattern: string[], firstColumn = 0): [number, number][] {
  return pattern.flatMap((line, row) =>
    [...line].flatMap((mark, column): [number, number][] => (mark === '#' ? [[firstColumn + column, row]] : [])),
  )
}
