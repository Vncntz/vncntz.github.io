/** Rows in the window of "How I ship", on wide screens. */
export const wideRows = 5

/** Phones and tablets show one group at a time, in a window this many panes across and down. */
export const narrowSize = 3

/** The [column, row] of the nth skill in a group, filled from left to right, then down. */
export function pane(n: number, columns: number, firstColumn = 0): [number, number] {
  return [firstColumn + (n % columns), Math.floor(n / columns)]
}
