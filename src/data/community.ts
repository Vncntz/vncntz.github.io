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
    id: 'io-extended',
    role: 'Attendee',
    title: 'Google I/O Extended Manila 2025',
    host: 'GDG Manila',
    place: 'Accenture People Hub, Taguig',
    date: '26 Jul 2025',
    summary: 'I went to talks on the rise of AI agents, and on AI as a help to people and not a replacement.',
    photos: [
      {
        src: '/community/io-group.webp',
        width: 1800,
        height: 939,
        caption: 'The Google I/O Extended Manila group photo. I am the one in focus.',
      },
      {
        src: '/community/io-badge.webp',
        width: 860,
        height: 1138,
        caption: 'My attendee badge.',
      },
      {
        src: '/community/io-agents.webp',
        width: 1262,
        height: 642,
        caption: 'A talk on the rise of AI agents.',
      },
      {
        src: '/community/io-quote.webp',
        width: 726,
        height: 564,
        caption: '“AI is here to help us, not replace us.”',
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
