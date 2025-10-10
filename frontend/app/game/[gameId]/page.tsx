import { PlayGame } from "@/components/play-game";
import { getGame } from "@/lib/contract";
import PlayerStatsComponent from "@/components/player-stats";

type Params = Promise<{ gameId: string }>;

export default async function GamePage({ params }: { params: Params }) {
  const gameId = (await params).gameId;
  const game = await getGame(parseInt(gameId));
  if (!game) return <div>Game not found</div>;

  return (
    <section className="flex flex-col items-center py-20">
      <div className="text-center mb-20">
        <h1 className="text-4xl font-bold">Game #{gameId}</h1>
        <span className="text-sm text-gray-500">
          Play the game with your opponent
        </span>
      </div>

      <div className="flex gap-8 mb-8">
        <div>
          <h3 className="text-lg font-semibold mb-2">Player 1 (X)</h3>
          <PlayerStatsComponent playerAddress={game["player-one"]} />
        </div>
        {game["player-two"] && (
          <div>
            <h3 className="text-lg font-semibold mb-2">Player 2 (O)</h3>
            <PlayerStatsComponent playerAddress={game["player-two"]} />
          </div>
        )}
      </div>

      <PlayGame game={game} />
    </section>
  );
}
