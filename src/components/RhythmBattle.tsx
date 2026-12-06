"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type GamePhase = "ready" | "playing" | "won" | "lost";
type Difficulty = "easy" | "hard";
type JudgementKind = "perfect" | "good" | "miss";
type RhythmNote = {
  id: number;
  lane: number;
  hitAt: number;
  judged: boolean;
};

type RhythmGameState = {
  difficulty: Difficulty;
  notes: RhythmNote[];
  startedAt: number;
  audioStartedAt: number;
  nextSoundNote: number;
  playerHp: number;
  monsterHp: number;
  score: number;
  combo: number;
  lastJudgement: string;
  lastJudgementKind: JudgementKind | "";
  lastJudgementUntil: number;
  lastSnapshotAt: number;
};

type GameSnapshot = {
  elapsed: number;
  playerHp: number;
  monsterHp: number;
  score: number;
  combo: number;
  judgement: string;
  judgementKind: JudgementKind | "";
};

const LANES = ["Q", "W", "E", "R"] as const;
const DIFFICULTIES: Record<Difficulty, {
  label: string;
  bpm: number;
  perfectWindow: number;
  goodWindow: number;
  inputWindow: number;
}> = {
  easy: { label: "쉬움", bpm: 90, perfectWindow: 0.09, goodWindow: 0.18, inputWindow: 0.24 },
  hard: { label: "어려움", bpm: 220, perfectWindow: 0.05, goodWindow: 0.1, inputWindow: 0.13 },
};
const PLAYER_MAX_HP = 108;
const MONSTER_MAX_HP = 280;
const NOTE_TRAVEL_TIME = 1.65;
const PLAYER_DAMAGE = 12;

function createChart(bpm: number): RhythmNote[] {
  const notes: RhythmNote[] = [];
  let hitAt = 2.7;
  let previousLane = -1;

  for (let id = 0; id < 240; id += 1) {
    let lane = Math.floor(Math.random() * LANES.length);
    if (lane === previousLane) lane = (lane + 1 + Math.floor(Math.random() * 3)) % LANES.length;
    notes.push({ id, lane, hitAt, judged: false });
    previousLane = lane;
    hitAt += 60 / bpm;
  }

  return notes;
}

function playTone(context: AudioContext, when: number, frequency: number, volume = 0.065) {
  if (context.state !== "running" || when < context.currentTime) return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, when);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.075);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(when);
  oscillator.stop(when + 0.08);
}

export default function RhythmBattle() {
  const gameRef = useRef<RhythmGameState | null>(null);
  const phaseRef = useRef<GamePhase>("ready");
  const audioRef = useRef<AudioContext | null>(null);
  const battleRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<GamePhase>("ready");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [soundAvailable, setSoundAvailable] = useState(true);
  const [snapshot, setSnapshot] = useState<GameSnapshot>({
    elapsed: 0,
    playerHp: PLAYER_MAX_HP,
    monsterHp: MONSTER_MAX_HP,
    score: 0,
    combo: 0,
    judgement: "",
    judgementKind: "",
  });

  const updateSnapshot = useCallback((game: RhythmGameState, elapsed: number) => {
    setSnapshot({
      elapsed: Math.max(0, elapsed),
      playerHp: game.playerHp,
      monsterHp: game.monsterHp,
      score: game.score,
      combo: game.combo,
      judgement: elapsed < game.lastJudgementUntil ? game.lastJudgement : "",
      judgementKind: elapsed < game.lastJudgementUntil ? game.lastJudgementKind : "",
    });
  }, []);

  const setJudgement = useCallback((
    game: RhythmGameState,
    elapsed: number,
    text: string,
    kind: JudgementKind,
  ) => {
    game.lastJudgement = text;
    game.lastJudgementKind = kind;
    game.lastJudgementUntil = elapsed + 0.8;
  }, []);

  const finishGame = useCallback((result: "won" | "lost", game: RhythmGameState, elapsed: number) => {
    phaseRef.current = result;
    setPhase(result);
    updateSnapshot(game, elapsed);
  }, [updateSnapshot]);

  useEffect(() => () => {
    if (audioRef.current && audioRef.current.state !== "closed") {
      void audioRef.current.close();
    }
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;

    let animationFrame = 0;
    const game = gameRef.current;
    if (!game) return;

    const tick = () => {
      const currentGame = gameRef.current;
      if (!currentGame || phaseRef.current !== "playing") return;

      const now = performance.now();
      const elapsed = (now - currentGame.startedAt) / 1000;
      const settings = DIFFICULTIES[currentGame.difficulty];

      for (const note of currentGame.notes) {
        if (note.judged || elapsed <= note.hitAt + settings.goodWindow) continue;

        note.judged = true;
        currentGame.playerHp = Math.max(0, currentGame.playerHp - PLAYER_DAMAGE);
        currentGame.combo = 0;
        setJudgement(currentGame, elapsed, "MISS", "miss");

        if (currentGame.playerHp === 0) {
          finishGame("lost", currentGame, elapsed);
          break;
        }
      }

      if (now - currentGame.lastSnapshotAt >= 40 || phaseRef.current !== "playing") {
        currentGame.lastSnapshotAt = now;
        updateSnapshot(currentGame, elapsed);
      }

      if (phaseRef.current === "playing") {
        animationFrame = window.requestAnimationFrame(tick);
      }
    };

    const scheduler = window.setInterval(() => {
      const currentGame = gameRef.current;
      const context = audioRef.current;
      if (!currentGame || !context || context.state !== "running") return;

      const elapsed = (performance.now() - currentGame.startedAt) / 1000;
      while (currentGame.nextSoundNote < currentGame.notes.length) {
        const note = currentGame.notes[currentGame.nextSoundNote];
        if (note.hitAt > elapsed + 0.12) break;
        currentGame.nextSoundNote += 1;
        if (!note.judged && note.hitAt >= elapsed - 0.04) {
          playTone(context, currentGame.audioStartedAt + note.hitAt, 760 + note.lane * 90);
        }
      }
    }, 25);

    animationFrame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.clearInterval(scheduler);
    };
  }, [finishGame, phase, setJudgement, updateSnapshot]);

  const startGame = () => {
    if (typeof window.AudioContext === "undefined") {
      setSoundAvailable(false);
    } else {
      if (!audioRef.current || audioRef.current.state === "closed") {
        audioRef.current = new window.AudioContext();
      }
      void audioRef.current.resume()
        .then(() => setSoundAvailable(true))
        .catch(() => setSoundAvailable(false));
    }

    const audioStartedAt = audioRef.current?.currentTime ?? 0;
    const settings = DIFFICULTIES[difficulty];
    gameRef.current = {
      difficulty,
      notes: createChart(settings.bpm),
      startedAt: performance.now() + 350,
      audioStartedAt: audioStartedAt + 0.35,
      nextSoundNote: 0,
      playerHp: PLAYER_MAX_HP,
      monsterHp: MONSTER_MAX_HP,
      score: 0,
      combo: 0,
      lastJudgement: "",
      lastJudgementKind: "",
      lastJudgementUntil: 0,
      lastSnapshotAt: 0,
    };
    phaseRef.current = "playing";
    setSnapshot({
      elapsed: 0,
      playerHp: PLAYER_MAX_HP,
      monsterHp: MONSTER_MAX_HP,
      score: 0,
      combo: 0,
      judgement: "",
      judgementKind: "",
    });
    setPhase("playing");
    battleRef.current?.focus();
  };

  const hitLane = (lane: number) => {
    const game = gameRef.current;
    if (!game || phaseRef.current !== "playing") return;

    const elapsed = (performance.now() - game.startedAt) / 1000;
    const settings = DIFFICULTIES[game.difficulty];
    const context = audioRef.current;
    if (context) playTone(context, context.currentTime, 430 + lane * 100, 0.035);

    const note = game.notes
      .filter((candidate) => !candidate.judged && Math.abs(candidate.hitAt - elapsed) <= settings.inputWindow)
      .sort((a, b) => Math.abs(a.hitAt - elapsed) - Math.abs(b.hitAt - elapsed))[0];

    if (!note) return;

    const difference = Math.abs(note.hitAt - elapsed);
    note.judged = true;

    if (note.lane === lane && difference <= settings.goodWindow) {
      const isPerfect = difference <= settings.perfectWindow;
      game.monsterHp = Math.max(0, game.monsterHp - (isPerfect ? 18 : 12));
      game.score += isPerfect ? 100 : 50;
      game.combo += 1;
      setJudgement(game, elapsed, isPerfect ? "PERFECT" : "GOOD", isPerfect ? "perfect" : "good");

      if (game.monsterHp === 0) {
        finishGame("won", game, elapsed);
        return;
      }
    } else {
      game.playerHp = Math.max(0, game.playerHp - PLAYER_DAMAGE);
      game.combo = 0;
      setJudgement(game, elapsed, note.lane === lane ? "MISS" : "WRONG LANE", "miss");

      if (game.playerHp === 0) {
        finishGame("lost", game, elapsed);
        return;
      }
    }

    updateSnapshot(game, elapsed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const lane = LANES.indexOf(event.key.toUpperCase() as (typeof LANES)[number]);
    if (lane < 0 || event.repeat) return;
    event.preventDefault();
    hitLane(lane);
  };

  const elapsed = Math.max(0, snapshot.elapsed);
  const visibleNotes = gameRef.current?.notes.filter((note) => (
    !note.judged
    && note.hitAt - elapsed <= NOTE_TRAVEL_TIME
    && note.hitAt - elapsed >= -DIFFICULTIES[difficulty].goodWindow
  )) ?? [];
  const activeDifficulty = phase === "playing" ? gameRef.current?.difficulty ?? difficulty : difficulty;
  const bpm = DIFFICULTIES[activeDifficulty].bpm;
  const gameResultText = phase === "won"
    ? "승리! 괴물을 쓰러뜨렸어요."
    : phase === "lost"
      ? "패배… 괴물에게 당했어요."
      : "";

  return (
    <section className="rhythm-section section-pad" id="rhythm">
      <div className="container">
        <div className="section-label"><span>PLAY / 02</span><i /></div>
        <div className="rhythm-heading">
          <div>
            <p className="section-overline">RHYTHM BATTLE</p>
            <h2>박자를 맞춰<br /><span>괴물을 쓰러뜨려요.</span></h2>
          </div>
        <p>난이도를 고르고 Q · W · E · R 키로 공격하세요.<br />박자를 놓치거나 다른 레인을 누르면 피해를 입어요.</p>
        </div>

        <div
          aria-label="QWER 리듬 전투 게임"
          className="rhythm-game"
          onKeyDown={handleKeyDown}
          ref={battleRef}
          tabIndex={0}
        >
          <div className="rhythm-difficulty" role="group" aria-label="난이도 선택">
            <span>난이도 선택</span>
            <div className="rhythm-difficulty-options">
              {(["easy", "hard"] as const).map((level) => (
                <button
                  aria-pressed={difficulty === level}
                  className={difficulty === level ? "rhythm-difficulty-active" : ""}
                  disabled={phase === "playing"}
                  key={level}
                  onClick={() => setDifficulty(level)}
                  type="button"
                >
                  <strong>{DIFFICULTIES[level].label}</strong>
                  <small>{DIFFICULTIES[level].bpm} BPM</small>
                </button>
              ))}
            </div>
          </div>

          <div className="rhythm-battlefield">
            <div className="rhythm-fighter rhythm-player">
              <svg aria-hidden="true" className="rhythm-player-art" viewBox="0 0 64 72">
                <circle cx="32" cy="12" r="8" />
                <path d="M32 22v23m0-16L18 38m14-9 14 9M32 45 20 64m12-19 13 19" />
              </svg>
              <div className="rhythm-fighter-info">
                <div className="rhythm-fighter-name"><span>YOU</span><strong>{snapshot.playerHp}</strong></div>
                <div
                  aria-label="플레이어 체력"
                  aria-valuemax={PLAYER_MAX_HP}
                  aria-valuemin={0}
                  aria-valuenow={snapshot.playerHp}
                  className="rhythm-health"
                  role="progressbar"
                >
                  <span className="rhythm-health-player" style={{ width: `${snapshot.playerHp / PLAYER_MAX_HP * 100}%` }} />
                </div>
              </div>
            </div>
            <span className="rhythm-versus">VS</span>
            <div className="rhythm-fighter rhythm-monster">
              <svg aria-hidden="true" className="rhythm-monster-art" viewBox="0 0 100 88">
                <path d="M18 10h64v12h12v46H80v12H62V68H40v12H22V68H6V28h12z" />
                <circle className="rhythm-monster-eye" cx="38" cy="42" r="7" />
                <circle className="rhythm-monster-eye" cx="66" cy="42" r="7" />
                <path className="rhythm-monster-mouth" d="M37 58q15 12 30 0" />
                <path className="rhythm-monster-mark" d="M26 27h10m28 0h10" />
              </svg>
              <div className="rhythm-fighter-info">
                <div className="rhythm-fighter-name"><span>BEAT MONSTER</span><strong>{snapshot.monsterHp}</strong></div>
                <div
                  aria-label="괴물 체력"
                  aria-valuemax={MONSTER_MAX_HP}
                  aria-valuemin={0}
                  aria-valuenow={snapshot.monsterHp}
                  className="rhythm-health"
                  role="progressbar"
                >
                  <span className="rhythm-health-monster" style={{ width: `${snapshot.monsterHp / MONSTER_MAX_HP * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="rhythm-scoreboard">
            <div><span>TEMPO</span><strong>{bpm}<small> BPM</small></strong></div>
            <div><span>SCORE</span><strong>{String(snapshot.score).padStart(5, "0")}</strong></div>
            <div><span>COMBO</span><strong>{String(snapshot.combo).padStart(2, "0")}<small>×</small></strong></div>
          </div>

          <div aria-hidden="true" className="rhythm-track">
            <div className="rhythm-lanes">
              {LANES.map((key) => (
                <div className={`rhythm-lane rhythm-lane-${key.toLowerCase()}`} key={key}>
                  <span>{key}</span>
                </div>
              ))}
            </div>
            <div className="rhythm-hit-line" />
            {visibleNotes.map((note) => {
              const progress = 1 - (note.hitAt - elapsed) / NOTE_TRAVEL_TIME;
              return (
                <span
                  className={`rhythm-note rhythm-note-${LANES[note.lane].toLowerCase()}`}
                  key={note.id}
                  style={{
                    left: `${note.lane * 25 + 12.5}%`,
                    top: `${Math.min(progress, 1) * 78}%`,
                  }}
                />
              );
            })}
            {snapshot.judgement && (
              <span className={`rhythm-judgement rhythm-judgement-${snapshot.judgementKind}`}>
                {snapshot.judgement}
              </span>
            )}
            {phase !== "playing" && (
              <div className="rhythm-overlay">
                <strong>{gameResultText || "READY?"}</strong>
                <span>{gameResultText || "박자에 맞춰 Q W E R 키를 눌러보세요."}</span>
              </div>
            )}
          </div>

          <div className="rhythm-inputs" aria-label="리듬 레인 입력">
            {LANES.map((key, lane) => (
              <button
                aria-label={`${key} 레인 입력`}
                className={`rhythm-input rhythm-input-${key.toLowerCase()}`}
                key={key}
                onClick={() => hitLane(lane)}
                type="button"
              >
                {key}
              </button>
            ))}
          </div>

          <div className="rhythm-controls">
            <p aria-live="polite" className="rhythm-status">
              {snapshot.judgement || (phase === "playing" ? "노트가 판정선에 올 때 레인 키를 누르세요." : "키보드 또는 터치로 플레이할 수 있어요.")}
            </p>
            <button className="button button-primary" onClick={startGame} type="button">
              {phase === "ready" ? "전투 시작" : phase === "playing" ? "다시 시작" : "다시 도전"}
            </button>
          </div>
          {!soundAvailable && (
            <p className="rhythm-audio-warning" role="status">
              이 브라우저에서는 박자 소리를 재생할 수 없어 화면 신호로 진행합니다.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
