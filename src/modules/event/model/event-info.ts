// Facts that read the same in every language; the date, place and other texts are in event-messages.
export const EVENT_INFO = {
  name: 'PREIKH AWARD',
  edition: 'All Time',
  year: 2026,
  // While true, the countdown shows "?" instead of numbers and there is no "add to calendar"
  // button; the date, time and place in event-messages should then be "?" too.
  isCeremonySecret: false,
  // Kazakhstan time (UTC+5): the countdown, the stages and the calendar entry.
  ceremonyStartIso: '2026-12-13T12:00:00+05:00',
  ceremonyEndIso: '2026-12-13T23:59:00+05:00',
} as const;
