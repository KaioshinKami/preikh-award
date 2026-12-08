import { defineMessages, useMessages } from '@/shared/i18n';
import { EVENT_INFO } from './event-info';

export type EventTexts = {
  dateLabel: string;
  timeLabel: string;
  venue: string;
  calendarTitle: string;
};

const EVENT_MESSAGES = defineMessages<EventTexts>({
  ru: {
    dateLabel: '13 декабря 2026',
    timeLabel: '12:00',
    venue: 'Мкр-10, дом 21, кв. 19',
    calendarTitle: `${EVENT_INFO.name} ${EVENT_INFO.year} — церемония`,
  },
  kk: {
    dateLabel: '2026 жылғы 13 желтоқсан',
    timeLabel: '12:00',
    venue: '10-шағынаудан, 21-үй, 19-пәтер',
    calendarTitle: `${EVENT_INFO.name} ${EVENT_INFO.year} — салтанат`,
  },
  en: {
    dateLabel: 'December 13, 2026',
    timeLabel: '12:00',
    venue: 'Microdistrict 10, bldg. 21, apt. 19',
    calendarTitle: `${EVENT_INFO.name} ${EVENT_INFO.year} — ceremony`,
  },
});

export function useEventTexts(): EventTexts {
  return useMessages(EVENT_MESSAGES);
}
