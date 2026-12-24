export type VideoSource = { kind: 'file'; src: string } | { kind: 'embed'; src: string }

/**
 * Turns a path from the data files into one that works on GitHub Pages, where the
 * site may be served from a sub-folder. Full URLs pass through untouched.
 */
export function resolveAsset(path: string, base: string = import.meta.env.BASE_URL): string {
  const value = path.trim()
  if (/^(?:[a-z]+:)?\/\//i.test(value) || /^(?:data|blob):/i.test(value)) return value
  return base + value.replace(/^\.?\/*/, '').replace(/^public\//, '')
}

/** Returns null when there is no video yet. */
export function resolveVideo(url: string, base?: string): VideoSource | null {
  const value = url.trim()
  if (!value) return null

  const youtube = value.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/,
  )
  if (youtube) {
    return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0` }
  }

  const vimeo = value.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/)
  if (vimeo) {
    const privacyHash = vimeo[2] ? `&h=${vimeo[2]}` : ''
    return { kind: 'embed', src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1${privacyHash}` }
  }

  return { kind: 'file', src: resolveAsset(value, base) }
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '0:00'
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}
