import type { Metadata } from "next";
import RhythmBattle from "@/components/RhythmBattle";
import ObstacleGame from "@/components/ObstacleGame";

export const metadata: Metadata = {
  title: "미니게임",
  description: "DarkFolio에서 잠깐 쉬어가며 즐기는 미니게임.",
};

export default function GamesPage() {
  return (
    <>
      <section className="games-intro section-pad">
        <div className="container">
          <div className="section-label"><span>THE PLAYGROUND</span><i /></div>
          <div className="games-intro-content">
            <div>
              <p className="section-overline">PICK YOUR CHALLENGE</p>
              <h1>미니게임<span className="accent">.</span></h1>
            </div>
            <nav aria-label="게임 바로가기" className="games-shortcuts">
              <a href="#game">01 / DODGE RUN <span>↓</span></a>
              <a href="#rhythm">02 / RHYTHM BATTLE <span>↓</span></a>
            </nav>
          </div>
        </div>
      </section>
      <ObstacleGame />
      <RhythmBattle />
    </>
  );
}
