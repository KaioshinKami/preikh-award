import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/modules/auth';
import { Button } from '@/shared/components';
import { useMessages } from '@/shared/i18n';
import { SITE_TITLE } from '@/shared/lib/site-title';
import { fetchLeaderboard, finishRound, startRound, type Leaderboard } from '../../api/game-api';
import { GameBoard } from '../../components/game-board/game-board';
import { Leaderboard as LeaderboardList } from '../../components/leaderboard/leaderboard';
import { COMBO_FOR_DOUBLE } from '../../lib/game-rules';
import { GameSounds } from '../../lib/game-sounds';
import { GAME_MESSAGES } from '../../model/game-messages';
import { useSnowballGame } from '../../model/use-snowball-game';
import styles from './game-page.module.scss';

const PHOTO_URL = '/game/target.jpg';

type SaveState = 'idle' | 'saving' | 'saved' | 'failed';

// The snowball game: thirty seconds of hitting the face that peeks out of the snow, with a
// leaderboard of everyone's best round. Anyone can play; signed-in players get on the board.
export function GamePage() {
  const t = useMessages(GAME_MESSAGES);
  const { user, openAuthDialog } = useAuth();
  const [leaderboard, setLeaderboard] = useState<Leaderboard | null>(null);
  const [hasLeaderboardError, setHasLeaderboardError] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [isNewBest, setIsNewBest] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const soundsRef = useRef<GameSounds | null>(null);
  const roundRef = useRef<Promise<string | null> | null>(null);
  const bestBeforeRef = useRef<number | null>(null);

  const getSounds = () => (soundsRef.current ??= new GameSounds());

  const loadLeaderboard = useCallback(() => {
    fetchLeaderboard().then(
      (data) => {
        setLeaderboard(data);
        setHasLeaderboardError(false);
      },
      () => setHasLeaderboardError(true),
    );
  }, []);

  useEffect(loadLeaderboard, [loadLeaderboard, user?.id]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${t.pageTitle} — ${SITE_TITLE}`;
    return () => {
      document.title = previousTitle;
    };
  }, [t.pageTitle]);

  useEffect(() => () => soundsRef.current?.close(), []);

  const game = useSnowballGame({
    onCountdown: () => getSounds().count(),
    onStart: () => getSounds().go(),
    onHit: (kind, streak) => getSounds().hit(kind, streak),
    onEnd: (score) => {
      getSounds().end();
      const round = roundRef.current;
      roundRef.current = null;
      if (!round) return;
      setSaveState('saving');
      round
        .then((id) => (id ? finishRound(id, score) : Promise.reject(new Error('no round'))))
        .then(() => {
          setSaveState('saved');
          setIsNewBest(bestBeforeRef.current === null || score > bestBeforeRef.current);
          loadLeaderboard();
        })
        .catch(() => setSaveState('failed'));
    },
  });

  const handleStart = () => {
    const sounds = getSounds();
    sounds.isOn = isSoundOn;
    sounds.unlock();
    setSaveState('idle');
    setIsNewBest(false);
    bestBeforeRef.current = leaderboard?.me?.best ?? null;
    // Only a signed-in player's round goes on the board.
    roundRef.current = user ? startRound().catch(() => null) : null;
    game.start();
  };

  const toggleSound = () => {
    const next = !isSoundOn;
    setIsSoundOn(next);
    getSounds().isOn = next;
    if (next) getSounds().unlock();
  };

  const isPlaying = game.phase === 'playing' || game.phase === 'countdown';
  const seconds = Math.ceil(game.timeLeftMs / 1000);
  const isDouble = game.streak >= COMBO_FOR_DOUBLE;

  return (
    <section className={styles.page}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h1 className={styles.title}>{t.title}</h1>
          <p className={styles.lead}>{t.lead}</p>
          <ul className={styles.rules}>
            <li>
              <img className={styles.ruleFace} src={PHOTO_URL} alt='' />
              {t.rules.friend}
            </li>
            <li>
              <img className={styles.ruleFace} data-gold='true' src={PHOTO_URL} alt='' />
              {t.rules.gold}
            </li>
            <li>
              <span className={styles.ruleIcon} aria-hidden='true'>
                ⛄
              </span>
              {t.rules.snowman}
            </li>
            <li>
              <span className={styles.ruleIcon} aria-hidden='true'>
                🔥
              </span>
              {t.rules.combo}
            </li>
          </ul>
        </header>

        <div className={styles.layout}>
          <div className={styles.play}>
            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statLabel}>{t.score}</span>
                <span className={styles.statValue}>{game.score}</span>
              </div>
              <div className={styles.stat} data-warning={isPlaying && seconds <= 5}>
                <span className={styles.statLabel}>{t.time}</span>
                <span className={styles.statValue}>{seconds}</span>
              </div>
              <div className={styles.stat} data-hot={isDouble}>
                <span className={styles.statLabel}>{t.combo}</span>
                <span className={styles.statValue}>
                  {game.streak}
                  {isDouble && <span className={styles.double}> {t.double}</span>}
                </span>
              </div>
              <button
                type='button'
                className={styles.sound}
                aria-pressed={isSoundOn}
                onClick={toggleSound}
              >
                {isSoundOn ? t.soundOn : t.soundOff}
              </button>
            </div>

            <div className={styles.boardWrap}>
              <GameBoard
                photoUrl={PHOTO_URL}
                targets={game.targets}
                floaters={game.floaters}
                onHit={game.hit}
              />

              {game.phase === 'countdown' && (
                <div className={styles.overlay} aria-live='assertive'>
                  <span key={game.countdown} className={styles.countdown}>
                    {game.countdown}
                  </span>
                </div>
              )}

              {(game.phase === 'ready' || game.phase === 'over') && (
                <div className={styles.overlay}>
                  <div className={styles.card} aria-live='polite'>
                    {game.phase === 'over' && (
                      <>
                        <p className={styles.result}>{t.result(game.score)}</p>
                        {saveState === 'saved' && isNewBest && (
                          <p className={styles.newBest}>{t.newBest}</p>
                        )}
                        {saveState === 'saving' && <p className={styles.note}>{t.saving}</p>}
                        {saveState === 'saved' && <p className={styles.note}>{t.saved}</p>}
                        {saveState === 'failed' && <p className={styles.note}>{t.notSaved}</p>}
                      </>
                    )}
                    <Button onClick={handleStart}>
                      {game.phase === 'over' ? t.again : t.start}
                    </Button>
                    {!user && (
                      <p className={styles.note}>
                        {t.guest}{' '}
                        <button
                          type='button'
                          className={styles.link}
                          onClick={() => openAuthDialog('login')}
                        >
                          {t.signIn}
                        </button>
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <LeaderboardList data={leaderboard} hasError={hasLeaderboardError} />
        </div>
      </div>
    </section>
  );
}
