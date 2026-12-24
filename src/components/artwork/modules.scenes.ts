/** Layouts for Modules.tsx. Positions are grid units on a base that runs from -0.8 to 8.8. */

export interface Block {
  x: number
  y: number
  w: number
  d: number
  h: number
  accent?: boolean
  face: 'people' | 'calendar' | 'bars' | 'list' | 'approve' | 'document' | 'lock'
}

export interface Palette {
  /** The three visible sides of the coloured block, then the ink on the pale ones. */
  top: string
  left: string
  right: string
  mark: string
}

export interface Scene {
  blocks: Block[]
  tracks: [number, number][][]
  /** Which tracks are travelled, one entry per traveller. Skip tracks that pass behind a tall block. */
  walks: number[]
  traveller: 'person' | 'document'
  palette: Palette
}

/** People move between the parts of an HR system. */
export const staffing: Scene = {
  blocks: [
    { x: 0, y: 0, w: 2, d: 2, h: 0.9, face: 'bars' },
    { x: 3, y: 0, w: 2, d: 2, h: 0.55, face: 'calendar' },
    { x: 0, y: 3, w: 2, d: 2, h: 0.55, face: 'list' },
    { x: 3, y: 3, w: 2, d: 2, h: 1.3, face: 'people', accent: true },
    { x: 6, y: 1.5, w: 2, d: 2, h: 0.7, face: 'approve' },
    { x: 1.5, y: 6, w: 2, d: 2, h: 0.8, face: 'calendar' },
  ],
  tracks: [
    [[5.1, 4], [5.5, 4], [5.5, 2.5], [6, 2.5]],
    [[4, 5.1], [4, 7], [3.5, 7]],
    [[4, 3], [4, 2]],
    [[3, 4], [2, 4]],
  ],
  walks: [0, 1, 0, 1],
  traveller: 'person',
  palette: { top: '#2a66b4', left: '#1b4a88', right: '#123763', mark: '#1d4f91' },
}

/** Applicants walk past rising steps, from job order to hire. */
export const recruitment: Scene = {
  blocks: [
    { x: -0.6, y: 2, w: 1.8, d: 1.8, h: 0.2, face: 'list' },
    { x: 1.5, y: 2, w: 1.8, d: 1.8, h: 0.4, face: 'people' },
    { x: 3.6, y: 2, w: 1.8, d: 1.8, h: 0.6, face: 'calendar' },
    { x: 5.7, y: 2, w: 1.8, d: 1.8, h: 1.1, face: 'approve', accent: true },
    { x: 0.6, y: 5.8, w: 1.8, d: 1.8, h: 0.3, face: 'document' },
    { x: 4.1, y: 5.8, w: 1.8, d: 1.8, h: 0.3, face: 'bars' },
  ],
  tracks: [
    [[-0.6, 4.7], [3, 4.7], [6.6, 4.7]],
    [[1.5, 5.8], [1.5, 4.7]],
    [[5, 5.8], [5, 4.7]],
  ],
  walks: [0, 0, 0, 0],
  traveller: 'person',
  palette: { top: '#7544d6', left: '#5628ab', right: '#3a1878', mark: '#5b2fae' },
}

/** Papers travel into a locked vault. */
export const documents: Scene = {
  blocks: [
    { x: 0, y: 0, w: 1.7, d: 1.7, h: 0.5, face: 'document' },
    { x: 3.1, y: -0.1, w: 1.7, d: 1.7, h: 0.35, face: 'document' },
    { x: 6.4, y: 0.4, w: 1.7, d: 1.7, h: 0.3, face: 'calendar' },
    { x: 0, y: 3.4, w: 1.7, d: 1.7, h: 0.35, face: 'list' },
    { x: 2.9, y: 2.9, w: 2.6, d: 2.6, h: 1.5, face: 'lock', accent: true },
    { x: 7, y: 3.4, w: 1.6, d: 1.6, h: 0.45, face: 'document' },
    { x: 0.6, y: 6.8, w: 1.6, d: 1.6, h: 0.6, face: 'document' },
    { x: 3.5, y: 7, w: 1.6, d: 1.6, h: 0.35, face: 'approve' },
  ],
  tracks: [
    [[7, 4.2], [5.6, 4.2]],
    [[2.2, 7.6], [2.8, 7.6], [2.8, 6.2], [4.2, 6.2], [4.2, 5.6]],
    [[1.7, 4.2], [2.9, 4.2]],
    [[4, 1.6], [4, 2.9]],
  ],
  walks: [0, 1, 0, 1],
  traveller: 'document',
  palette: { top: '#17877c', left: '#0f655d', right: '#0a4540', mark: '#12675f' },
}
