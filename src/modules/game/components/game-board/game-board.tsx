import { useMessages } from '@/shared/i18n';
import { HOLE_COUNT } from '../../lib/game-rules';
import { GAME_MESSAGES } from '../../model/game-messages';
import type { Floater, Target } from '../../model/use-snowball-game';
import styles from './game-board.module.scss';

type GameBoardProps = {
  photoUrl: string;
  targets: Target[];
  floaters: Floater[];
  onHit: (id: number) => void;
};

const HOLES = Array.from({ length: HOLE_COUNT }, (_, index) => index);

function Snowman() {
  return (
    <svg className={styles.snowman} viewBox='0 0 100 100' aria-hidden='true'>
      <circle cx='50' cy='72' r='25' fill='#f8fafc' stroke='#cbd5e1' strokeWidth='2' />
      <circle cx='50' cy='38' r='19' fill='#f8fafc' stroke='#cbd5e1' strokeWidth='2' />
      <rect x='35' y='6' width='30' height='16' rx='2' fill='#0b1b33' />
      <rect x='28' y='19' width='44' height='6' rx='3' fill='#0b1b33' />
      <circle cx='43' cy='35' r='2.6' fill='#0b1b33' />
      <circle cx='57' cy='35' r='2.6' fill='#0b1b33' />
      <polygon points='50,40 66,44 50,46' fill='#f97316' />
      <rect x='30' y='53' width='40' height='7' rx='3.5' fill='#ef4444' />
      <circle cx='50' cy='68' r='2.4' fill='#0b1b33' />
      <circle cx='50' cy='79' r='2.4' fill='#0b1b33' />
    </svg>
  );
}

function Crown() {
  return (
    <svg className={styles.crown} viewBox='0 0 40 24' aria-hidden='true'>
      <path
        d='M3 21 6 5l8 8 6-11 6 11 8-8 3 16z'
        fill='#fbbf24'
        stroke='#b45309'
        strokeWidth='1.5'
        strokeLinejoin='round'
      />
    </svg>
  );
}

// Nine holes in a snowdrift. A face (or a snowman) slides up out of one, and a tap throws the
// snowball. Taps react on press, not on release, so a quick tap is never too late.
export function GameBoard({ photoUrl, targets, floaters, onHit }: GameBoardProps) {
  const t = useMessages(GAME_MESSAGES);

  return (
    <div className={styles.board}>
      {HOLES.map((hole) => {
        const target = targets.find((item) => item.hole === hole);
        const holeFloaters = floaters.filter((item) => item.hole === hole);
        return (
          <div key={hole} className={styles.hole}>
            <span className={styles.pit} aria-hidden='true' />
            <div className={styles.window}>
              {target && (
                <button
                  key={target.id}
                  type='button'
                  className={styles.target}
                  data-kind={target.kind}
                  data-state={target.state}
                  aria-label={
                    target.kind === 'snowman'
                      ? t.snowmanLabel
                      : target.kind === 'gold'
                        ? t.goldLabel
                        : t.hitLabel
                  }
                  onPointerDown={(event) => {
                    event.preventDefault();
                    onHit(target.id);
                  }}
                  onClick={() => onHit(target.id)}
                >
                  {target.kind === 'snowman' ? (
                    <Snowman />
                  ) : (
                    <>
                      {target.kind === 'gold' && <Crown />}
                      <img className={styles.face} src={photoUrl} alt='' draggable={false} />
                    </>
                  )}
                  <span className={styles.splat} aria-hidden='true' />
                </button>
              )}
            </div>
            <span className={styles.rim} aria-hidden='true' />
            {holeFloaters.map((floater) => (
              <span
                key={floater.id}
                className={styles.floater}
                data-tone={floater.points < 0 ? 'minus' : floater.points >= 5 ? 'bonus' : 'plus'}
                aria-hidden='true'
              >
                {floater.points > 0 ? `+${floater.points}` : `−${Math.abs(floater.points)}`}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
