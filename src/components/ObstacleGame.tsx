"use client";

import { useEffect, useRef, useState } from "react";

type GamePhase = "ready" | "playing" | "over";

type Obstacle = {
  x: number;
  width: number;
  height: number;
  kind: "ground" | "air";
};

type GameState = {
  playerY: number;
  playerVelocity: number;
  isSliding: boolean;
  obstacles: Obstacle[];
  elapsed: number;
  spawnIn: number;
  score: number;
  lastFrame: number;
  lastScoreUpdate: number;
  ended: boolean;
};

const STORAGE_KEY = "darkfolio-obstacle-game-best";
const PLAYER_X = 72;
const PLAYER_WIDTH = 28;
const PLAYER_HEIGHT = 50;
const AIR_HAZARD_HEIGHT = 11;
const AIR_HAZARD_TOP_OFFSET = 43;

function createGameState(): GameState {
  return {
    playerY: 0,
    playerVelocity: 0,
    isSliding: false,
    obstacles: [],
    elapsed: 0,
    spawnIn: 0.9,
    score: 0,
    lastFrame: 0,
    lastScoreUpdate: 0,
    ended: false,
  };
}

function drawGame(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  game: GameState,
) {
  const groundY = height - 27;
  const feetY = groundY - game.playerY;
  const isSliding = game.isSliding && game.playerY === 0;
  const stride = Math.sin(game.elapsed * 14) * 6;

  context.clearRect(0, 0, width, height);
  context.fillStyle = "#0e0d12";
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(255,255,255,.045)";
  context.lineWidth = 1;
  for (let x = 20; x < width; x += 48) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, groundY);
    context.stroke();
  }

  context.fillStyle = "rgba(181,154,255,.55)";
  for (let x = 18; x < width; x += 74) {
    const dotX = (x - (game.elapsed * 42) % 74 + 74) % width;
    context.fillRect(dotX, groundY + 13, 18, 2);
  }

  context.strokeStyle = "rgba(181,154,255,.48)";
  context.beginPath();
  context.moveTo(0, groundY);
  context.lineTo(width, groundY);
  context.stroke();

  context.strokeStyle = "#c8b5ff";
  context.fillStyle = "#c8b5ff";
  context.lineWidth = 3;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.shadowColor = "rgba(181,154,255,.5)";
  context.shadowBlur = 10;

  if (isSliding) {
    context.beginPath();
    context.arc(PLAYER_X + 23, feetY - 14, 5, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(PLAYER_X + 18, feetY - 12);
    context.lineTo(PLAYER_X + 7, feetY - 9);
    context.lineTo(PLAYER_X + 2, feetY - 3);
    context.moveTo(PLAYER_X + 11, feetY - 10);
    context.lineTo(PLAYER_X + 20, feetY - 4);
    context.stroke();
  } else {
    const centerX = PLAYER_X + PLAYER_WIDTH / 2;
    const headY = feetY - 43;

    context.beginPath();
    context.arc(centerX, headY, 6, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(centerX, headY + 7);
    context.lineTo(centerX, feetY - 17);
    context.moveTo(centerX, feetY - 31);
    context.lineTo(centerX - 10, feetY - 25 + stride * 0.35);
    context.lineTo(centerX - 13, feetY - 18 + stride * 0.35);
    context.moveTo(centerX, feetY - 31);
    context.lineTo(centerX + 10, feetY - 25 - stride * 0.35);
    context.lineTo(centerX + 13, feetY - 18 - stride * 0.35);
    context.moveTo(centerX, feetY - 17);
    context.lineTo(centerX - 7 - stride * 0.5, feetY - 8);
    context.lineTo(centerX - 9 - stride, feetY);
    context.moveTo(centerX, feetY - 17);
    context.lineTo(centerX + 7 + stride * 0.5, feetY - 8);
    context.lineTo(centerX + 9 + stride, feetY);
    context.stroke();
  }
  context.shadowBlur = 0;

  for (const obstacle of game.obstacles) {
    const obstacleTop = obstacle.kind === "air"
      ? groundY - AIR_HAZARD_TOP_OFFSET
      : groundY - obstacle.height;
    const obstacleHeight = obstacle.kind === "air" ? AIR_HAZARD_HEIGHT : obstacle.height;
    context.fillStyle = obstacle.kind === "air" ? "#332744" : "#25202f";
    context.fillRect(obstacle.x, obstacleTop, obstacle.width, obstacleHeight);
    context.strokeStyle = "#d1c1ff";
    context.strokeRect(obstacle.x + 0.5, obstacleTop + 0.5, obstacle.width - 1, obstacleHeight - 1);
    context.fillStyle = "#b59aff";
    context.fillRect(
      obstacle.x + 5,
      obstacleTop + Math.floor(obstacleHeight / 2) - 1,
      Math.max(4, obstacle.width - 10),
      3,
    );
  }
}

export default function ObstacleGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<GameState>(createGameState());
  const phaseRef = useRef<GamePhase>("ready");
  const bestScoreRef = useRef(0);
  const [phase, setPhase] = useState<GamePhase>("ready");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    try {
      const savedScore = Number(window.localStorage.getItem(STORAGE_KEY));
      if (Number.isFinite(savedScore) && savedScore > 0) {
        bestScoreRef.current = savedScore;
        setBestScore(savedScore);
      }
    } catch {
      setStorageAvailable(false);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let animationFrame = 0;
    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = window.devicePixelRatio || 1;
      const pixelWidth = Math.floor(bounds.width * pixelRatio);
      const pixelHeight = Math.floor(bounds.height * pixelRatio);

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      }
    };
    const stopSliding = () => {
      gameRef.current.isSliding = false;
    };

    const renderFrame = (time: number) => {
      resizeCanvas();
      const bounds = canvas.getBoundingClientRect();
      const game = gameRef.current;
      const currentPhase = phaseRef.current;

      if (currentPhase === "playing" && !game.ended) {
        const delta = game.lastFrame
          ? Math.min((time - game.lastFrame) / 1000, 0.04)
          : 0;
        game.lastFrame = time;
        game.elapsed += delta;
        game.score = Math.floor(game.elapsed * 10);
        game.spawnIn -= delta;

        if (game.spawnIn <= 0) {
          const kind = Math.random() < 0.36 ? "air" : "ground";
          game.obstacles.push({
            x: bounds.width + 12,
            width: kind === "air" ? 42 + Math.random() * 16 : 23 + Math.random() * 14,
            height: kind === "air" ? AIR_HAZARD_HEIGHT : 22 + Math.random() * 30,
            kind,
          });
          game.spawnIn = Math.max(0.72, 1.4 - game.elapsed * 0.01) + Math.random() * 0.35;
        }

        const speed = Math.min(300 + game.elapsed * 9, 900);
        game.obstacles = game.obstacles.filter((obstacle) => {
          obstacle.x -= speed * delta;
          return obstacle.x + obstacle.width > 0;
        });

        game.playerY += game.playerVelocity * delta;
        game.playerVelocity -= 1550 * delta;
        if (game.playerY < 0) {
          game.playerY = 0;
          game.playerVelocity = 0;
        }

        const groundY = bounds.height - 27;
        const isSliding = game.isSliding && game.playerY === 0;
        const playerWidth = isSliding ? PLAYER_WIDTH : 20;
        const playerHeight = isSliding ? 20 : PLAYER_HEIGHT;
        const playerLeft = PLAYER_X + (PLAYER_WIDTH - playerWidth) / 2;
        const playerTop = groundY - playerHeight - game.playerY;
        const hit = game.obstacles.some((obstacle) => {
          const obstacleTop = obstacle.kind === "air"
            ? groundY - AIR_HAZARD_TOP_OFFSET
            : groundY - obstacle.height;
          const obstacleHeight = obstacle.kind === "air" ? AIR_HAZARD_HEIGHT : obstacle.height;

          return playerLeft < obstacle.x + obstacle.width
            && playerLeft + playerWidth > obstacle.x
            && playerTop < obstacleTop + obstacleHeight
            && playerTop + playerHeight > obstacleTop;
        });

        if (hit) {
          game.ended = true;
          game.isSliding = false;
          phaseRef.current = "over";
          setScore(game.score);
          setPhase("over");

          if (game.score > bestScoreRef.current) {
            bestScoreRef.current = game.score;
            setBestScore(game.score);
            try {
              window.localStorage.setItem(STORAGE_KEY, String(game.score));
            } catch {
              setStorageAvailable(false);
            }
          }
        } else if (time - game.lastScoreUpdate > 120) {
          game.lastScoreUpdate = time;
          setScore(game.score);
        }
      } else {
        game.lastFrame = time;
      }

      drawGame(context, bounds.width, bounds.height, game);
      animationFrame = window.requestAnimationFrame(renderFrame);
    };

    resizeCanvas();
    animationFrame = window.requestAnimationFrame(renderFrame);
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("blur", stopSliding);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("blur", stopSliding);
    };
  }, []);

  const startGame = () => {
    gameRef.current = createGameState();
    phaseRef.current = "playing";
    setScore(0);
    setPhase("playing");
    stageRef.current?.focus();
  };

  const jumpOrStart = () => {
    if (phaseRef.current !== "playing") {
      startGame();
      return;
    }

    const game = gameRef.current;
    if (game.playerY === 0) {
      game.playerVelocity = 610;
      game.isSliding = false;
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.code === "ArrowDown") {
      event.preventDefault();
      if (phaseRef.current === "playing") gameRef.current.isSliding = true;
      return;
    }
    if (event.code !== "Space" && event.code !== "ArrowUp") return;
    event.preventDefault();
    if (!event.repeat) jumpOrStart();
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.code === "ArrowDown") gameRef.current.isSliding = false;
  };

  const startSliding = () => {
    if (phaseRef.current === "playing") gameRef.current.isSliding = true;
  };

  const stopSliding = () => {
    gameRef.current.isSliding = false;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget && event.target !== canvasRef.current) return;
    stageRef.current?.focus();
    jumpOrStart();
  };

  const statusText = phase === "ready"
    ? "스페이스바, ↑ 키 또는 화면을 눌러 시작하세요."
    : phase === "playing"
      ? "스페이스바 / ↑ 점프 · ↓ 또는 버튼을 누르고 슬라이드"
      : "충돌했어요. 다시 도전해 보세요.";

  return (
    <section className="game-section section-pad" id="game">
      <div className="container">
        <div className="section-label"><span>03 / TAKE A BREAK</span><i /></div>
        <div className="game-heading">
          <div>
            <p className="section-overline">A TINY ARCADE</p>
            <h2>잠깐 쉬어가도<br /><span>좋아요.</span></h2>
          </div>
          <div className="game-scores" aria-label="게임 점수">
            <div><span>SCORE</span><strong>{String(score).padStart(3, "0")}</strong></div>
            <div><span>BEST</span><strong>{String(bestScore).padStart(3, "0")}</strong></div>
          </div>
        </div>

        <div
          aria-label="장애물 피하기 게임. 스페이스바와 위쪽 화살표로 점프하고, 아래쪽 화살표를 누르는 동안 슬라이드합니다. 터치로도 조작할 수 있습니다."
          className="game-stage"
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onPointerDown={handlePointerDown}
          ref={stageRef}
          tabIndex={0}
        >
          <canvas aria-hidden="true" className="game-canvas" ref={canvasRef} />
          {phase !== "playing" && (
            <div className="game-overlay" aria-hidden="true">
              <span>{phase === "ready" ? "READY WHEN YOU ARE" : "RUN ENDED"}</span>
              <strong>{phase === "ready" ? "D" : "↻"}</strong>
            </div>
          )}
        </div>

        <div className="game-controls">
          <p aria-live="polite" className="game-status">{statusText}</p>
          <div className="game-actions">
            <button
              className="button button-primary"
              onClick={jumpOrStart}
              type="button"
            >
              {phase === "ready" ? "게임 시작" : phase === "playing" ? "점프하기 ↑" : "다시 도전"}
            </button>
            {phase === "playing" && (
              <button
                aria-label="누르고 있는 동안 슬라이드"
                className="button button-secondary game-slide-button"
                onBlur={stopSliding}
                onKeyDown={(event) => {
                  if (event.code === "Space" || event.code === "Enter") {
                    event.preventDefault();
                    startSliding();
                  }
                }}
                onKeyUp={(event) => {
                  if (event.code === "Space" || event.code === "Enter") stopSliding();
                }}
                onPointerCancel={stopSliding}
                onPointerDown={(event) => {
                  event.preventDefault();
                  startSliding();
                }}
                onPointerLeave={stopSliding}
                onPointerUp={stopSliding}
                type="button"
              >
                누르고 슬라이드 ↓
              </button>
            )}
          </div>
        </div>
        {!storageAvailable && (
          <p className="game-storage-warning" role="status">
            브라우저 설정 때문에 최고 기록을 저장하지 못했어요.
          </p>
        )}
      </div>
    </section>
  );
}
