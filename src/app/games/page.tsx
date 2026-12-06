import type { Metadata } from "next";
import ObstacleGame from "@/components/ObstacleGame";

export const metadata: Metadata = {
  title: "미니게임",
  description: "DarkFolio에서 잠깐 쉬어가며 즐기는 미니게임.",
};

export default function GamesPage() {
  return <ObstacleGame />;
}
