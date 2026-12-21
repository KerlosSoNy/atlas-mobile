import type { ImageSource } from 'expo-image';

/**
 * Design icons for subjects (design assets, not store content). Copied from
 * atlas/src/data/catalog/subjects.ts. The web falls back to these when a subject
 * value has no image in the store, matched by the camel-cased English value.
 */
const ICONS = {
  biology: require('../../../assets/images/subjects/subject-biology.svg'),
  physics: require('../../../assets/images/subjects/subject-physics.svg'),
  maths: require('../../../assets/images/subjects/subject-maths.svg'),
  chemistry: require('../../../assets/images/subjects/subject-chemistry.svg'),
  science: require('../../../assets/images/subjects/subject-science.svg'),
  computerScience: require('../../../assets/images/subjects/subject-computer-science.svg'),
  psychology: require('../../../assets/images/subjects/subject-psychology.svg'),
  accounting: require('../../../assets/images/subjects/subject-accounting.svg'),
  business: require('../../../assets/images/subjects/subject-business.svg'),
  arabic: require('../../../assets/images/subjects/subject-arabic.svg'),
  english: require('../../../assets/images/subjects/subject-english.svg'),
  italian: require('../../../assets/images/subjects/subject-italian.svg'),
} as const satisfies Record<string, number>;

/** Subjects the design has no icon for borrow the closest one, as on the web. */
const ALIASES: Record<string, keyof typeof ICONS> = {
  economics: 'business',
  humanBiology: 'biology',
  environmentalScience: 'science',
};

const camel = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : ''));

/** The store image if there is one, else the design icon for the value, else the default (biology), like the web. */
export function subjectIcon(value: string, imageUrl?: string | null): ImageSource | number {
  if (imageUrl) return { uri: imageUrl };
  const key = camel(value);
  if (key in ICONS) return ICONS[key as keyof typeof ICONS];
  if (ALIASES[key]) return ICONS[ALIASES[key]];
  if (key.startsWith('math')) return ICONS.maths;
  return ICONS.biology;
}
