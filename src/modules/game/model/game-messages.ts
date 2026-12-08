import { defineMessages } from '@/shared/i18n';

type GameTexts = {
  pageTitle: string;
  eyebrow: string;
  title: string;
  // The big headline of the game page.
  shout: string;
  lead: string;
  rules: { friend: string; gold: string; snowman: string; combo: string };
  start: string;
  again: string;
  score: string;
  time: string;
  combo: string;
  double: string;
  result: (score: number) => string;
  newBest: string;
  saved: string;
  saving: string;
  notSaved: string;
  guest: string;
  signIn: string;
  hitLabel: string;
  goldLabel: string;
  snowmanLabel: string;
  soundOn: string;
  soundOff: string;
  leaderboard: {
    title: string;
    empty: string;
    you: string;
    yourPlace: (rank: number, best: number) => string;
    loadError: string;
  };
};

export const GAME_MESSAGES = defineMessages<GameTexts>({
  ru: {
    pageTitle: 'Снежная битва',
    eyebrow: 'Мини-игра · Снежная битва',
    title: 'Снежная битва',
    shout: 'ДАВАЙ СПЕШИ ПИЗДИТЬ ЕРТАЯ',
    lead: 'Попади снежком в Ертая, пока он не спрятался в сугроб. У тебя 30 секунд!',
    rules: {
      friend: '+1 за попадание',
      gold: 'Золотой: +5',
      snowman: 'Снеговик: −3, не трогай',
      combo: '5 попаданий подряд — очки ×2',
    },
    start: 'Начать',
    again: 'Ещё раз',
    score: 'Очки',
    time: 'Время',
    combo: 'Серия',
    double: '×2',
    result: (score) => `Твой результат: ${score}`,
    newBest: 'Новый рекорд!',
    saved: 'Результат в таблице лидеров',
    saving: 'Сохраняем результат…',
    notSaved: 'Не удалось сохранить результат',
    guest: 'Войди, чтобы попасть в таблицу лидеров',
    signIn: 'Войти',
    hitLabel: 'Попасть снежком',
    goldLabel: 'Золотой — попасть снежком',
    snowmanLabel: 'Снеговик — не трогать',
    soundOn: 'Звук вкл.',
    soundOff: 'Звук выкл.',
    leaderboard: {
      title: 'Таблица лидеров',
      empty: 'Пока никто не играл — стань первым!',
      you: 'вы',
      yourPlace: (rank, best) => `Ваше место: ${rank} · лучший результат ${best}`,
      loadError: 'Не удалось загрузить таблицу',
    },
  },
  kk: {
    pageTitle: 'Қар атысу',
    eyebrow: 'Шағын ойын · Қар атысу',
    title: 'Қар атысу',
    shout: 'ТЕЗ БОЛ, ЕРТАЙДЫ ҰР!',
    lead: 'Ертай қар үйіндісіне жасырынғанша оған қар лақтыр. Уақыт — 30 секунд!',
    rules: {
      friend: 'Тигізсең +1',
      gold: 'Алтын: +5',
      snowman: 'Аққала: −3, тиме',
      combo: 'Қатарынан 5 рет тигізсең — ұпай ×2',
    },
    start: 'Бастау',
    again: 'Тағы бір рет',
    score: 'Ұпай',
    time: 'Уақыт',
    combo: 'Қатар',
    double: '×2',
    result: (score) => `Нәтижең: ${score}`,
    newBest: 'Жаңа рекорд!',
    saved: 'Нәтиже көшбасшылар кестесінде',
    saving: 'Нәтижені сақтап жатырмыз…',
    notSaved: 'Нәтижені сақтау мүмкін болмады',
    guest: 'Көшбасшылар кестесіне ену үшін кір',
    signIn: 'Кіру',
    hitLabel: 'Қармен тигізу',
    goldLabel: 'Алтын — қармен тигізу',
    snowmanLabel: 'Аққала — тимеу',
    soundOn: 'Дыбыс қосулы',
    soundOff: 'Дыбыс өшірулі',
    leaderboard: {
      title: 'Көшбасшылар кестесі',
      empty: 'Әзірге ешкім ойнаған жоқ — бірінші бол!',
      you: 'сіз',
      yourPlace: (rank, best) => `Орныңыз: ${rank} · үздік нәтиже ${best}`,
      loadError: 'Кестені жүктеу мүмкін болмады',
    },
  },
  en: {
    pageTitle: 'Snowball Fight',
    eyebrow: 'Mini-game · Snowball Fight',
    title: 'Snowball Fight',
    shout: 'HURRY UP AND SMACK ERTAI!',
    lead: 'Hit Ertai with a snowball before he hides in the snowdrift. You have 30 seconds!',
    rules: {
      friend: '+1 per hit',
      gold: 'Golden: +5',
      snowman: 'Snowman: −3, leave it',
      combo: '5 hits in a row — double points',
    },
    start: 'Start',
    again: 'Play again',
    score: 'Score',
    time: 'Time',
    combo: 'Streak',
    double: '×2',
    result: (score) => `Your score: ${score}`,
    newBest: 'New best!',
    saved: 'On the leaderboard',
    saving: 'Saving your score…',
    notSaved: "Couldn't save your score",
    guest: 'Sign in to get on the leaderboard',
    signIn: 'Sign in',
    hitLabel: 'Throw a snowball',
    goldLabel: 'Golden — throw a snowball',
    snowmanLabel: 'Snowman — leave it',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    leaderboard: {
      title: 'Leaderboard',
      empty: 'Nobody has played yet — be the first!',
      you: 'you',
      yourPlace: (rank, best) => `Your place: ${rank} · best ${best}`,
      loadError: "Couldn't load the leaderboard",
    },
  },
});
