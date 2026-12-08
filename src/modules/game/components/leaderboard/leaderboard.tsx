import { useMessages } from '@/shared/i18n';
import type { Leaderboard as LeaderboardData } from '../../api/game-api';
import { GAME_MESSAGES } from '../../model/game-messages';
import styles from './leaderboard.module.scss';

type LeaderboardProps = {
  data: LeaderboardData | null;
  hasError: boolean;
};

// Each player's best round, best first; the visitor's own row is highlighted.
export function Leaderboard({ data, hasError }: LeaderboardProps) {
  const t = useMessages(GAME_MESSAGES).leaderboard;

  return (
    <section className={styles.board} aria-labelledby='game-leaderboard'>
      <h2 id='game-leaderboard' className={styles.title}>
        {t.title}
      </h2>
      {hasError && !data && <p className={styles.note}>{t.loadError}</p>}
      {data && data.leaders.length === 0 && <p className={styles.note}>{t.empty}</p>}
      {data && data.leaders.length > 0 && (
        <ol className={styles.list}>
          {data.leaders.map((leader, index) => (
            <li
              key={`${leader.name}-${index}`}
              className={styles.row}
              data-place={Math.min(index + 1, 4)}
              data-me={leader.isMe}
            >
              <span className={styles.place}>{index + 1}</span>
              <span className={styles.name}>
                {leader.name}
                {leader.isMe && <span className={styles.you}> ({t.you})</span>}
              </span>
              <span className={styles.best}>{leader.best}</span>
            </li>
          ))}
        </ol>
      )}
      {data?.me && <p className={styles.mine}>{t.yourPlace(data.me.rank, data.me.best)}</p>}
    </section>
  );
}
