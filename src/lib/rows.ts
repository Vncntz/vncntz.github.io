interface Sized {
  width: number
  height: number
}

export const ratio = (photo: Sized) => photo.width / photo.height

/**
 * Splits photos into rows of about the same height, in order and without cropping.
 * `target` is how wide a row should be for each unit of its height.
 */
export function toRows<T extends Sized>(photos: T[], target: number): T[][] {
  const total = photos.reduce((sum, photo) => sum + ratio(photo), 0)
  const count = Math.min(photos.length, Math.max(1, Math.round(total / target)))
  const rows: T[][] = []
  let rest = [...photos]
  let left = total

  for (let n = count; n > 0; n--) {
    const share = left / n
    const row: T[] = []
    let wide = 0
    // Keep at least one photo for each row still to come.
    while (rest.length > n - 1) {
      const next = ratio(rest[0]!)
      if (n > 1 && row.length > 0 && Math.abs(wide + next - share) > Math.abs(wide - share)) break
      row.push(rest[0]!)
      rest = rest.slice(1)
      wide += next
    }
    rows.push(row)
    left -= wide
  }
  return rows
}
