export interface Photo {
  /** An image in public/community/, or a full URL. Blur other people's faces, names and signatures first. */
  src: string
  /** The size of the file in pixels, so the wall can lay it out before it loads. */
  width: number
  height: number
  /** Says what is in the picture. Shown under it when it is opened. */
  caption: string
}

export interface CommunityEvent {
  id: string
  role: string
  title: string
  /** The group that ran it. */
  host?: string
  place?: string
  date: string
  summary?: string
  photos: Photo[]
}

/** The first event is the large one, with its photos. The rest are listed below it. */
export const events: [CommunityEvent, ...CommunityEvent[]] = [
  {
    id: 'devfest',
    role: 'Facilitator',
    title: 'GDG DevFest Manila 2025',
    host: 'GDG Manila',
    place: 'Accenture People Hub, BGC',
    date: '15 Nov 2025',
    summary: 'I facilitated a codelab and a workshop, as one of 14 facilitators on the day.',
    photos: [
      {
        src: '/community/devfest-group.webp',
        width: 1800,
        height: 1012,
        caption: 'Group photo at the Google sign, DevFest Manila 2025.',
      },
      {
        src: '/community/devfest-photo-booth.webp',
        width: 1200,
        height: 1312,
        caption: 'Our photo booth print from the day.',
      },
      {
        src: '/community/devfest-certificate.webp',
        width: 1600,
        height: 1130,
        caption: 'My certificate of appreciation as a facilitator.',
      },
      {
        src: '/community/devfest-slide.webp',
        width: 1200,
        height: 1167,
        caption: 'My name on the facilitators’ slide.',
      },
    ],
  },
  {
    id: 'cloud-next-extended',
    role: 'Participant',
    title: 'Cloud Next Extended 2025',
    host: 'GDG Cloud Manila',
    place: 'Taguig',
    date: 'Jul 2025',
    summary: 'Hands-on code labs on Google Cloud, cloud-native development and deployment.',
    photos: [],
  },
]
