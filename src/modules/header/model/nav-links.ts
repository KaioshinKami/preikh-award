import { defineMessages, useMessages } from '@/shared/i18n';
import { GAME_PATH } from '@/shared/lib/navigation';

export type NavLink = {
  href: string;
  label: string;
};

// Sections of the main page; the leading "/" makes them work from a nomination page too.
const NAV_TARGETS = ['about', 'nominations', 'stages', 'tickets', 'faq'] as const;
type NavTarget = (typeof NAV_TARGETS)[number];

const NAV_MESSAGES = defineMessages<Record<NavTarget | 'game', string>>({
  ru: {
    about: 'О премии',
    nominations: 'Номинации',
    stages: 'Этапы',
    tickets: 'Билеты',
    faq: 'FAQ',
    game: 'Мини-игра',
  },
  kk: {
    about: 'Сыйлық туралы',
    nominations: 'Номинациялар',
    stages: 'Кезеңдер',
    tickets: 'Билеттер',
    faq: 'FAQ',
    game: 'Шағын ойын',
  },
  en: {
    about: 'About',
    nominations: 'Nominations',
    stages: 'Stages',
    tickets: 'Tickets',
    faq: 'FAQ',
    game: 'Mini-game',
  },
});

export function useNavLinks(): NavLink[] {
  const labels = useMessages(NAV_MESSAGES);
  return [
    ...NAV_TARGETS.map((target) => ({ href: `/#${target}`, label: labels[target] })),
    // The snowball game has its own page.
    { href: GAME_PATH, label: labels.game },
  ];
}
