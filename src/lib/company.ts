/** "Tala Bakery" becomes "tala-bakery", for file names and addresses. */
export function slug(name: string): string {
  const plain = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f’']/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
  return plain || 'your-company'
}

/** The first letter or number, for a logo. */
export const monogram = (name: string) => (name.match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase()

/** Letters in the longest word, because that is what limits how large a name can be set. */
export const longestWord = (name: string) => Math.max(...name.trim().split(/\s+/).map((word) => [...word].length))
