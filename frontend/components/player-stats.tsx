"use client";

import { useEffect, useState } from "react";
import { getPlayerStats, PlayerStats } from "@/lib/contract";
import { useContractEvents } from "@/hooks/use-contract-events";

interface PlayerStatsProps {
  playerAddress: string;
}

export default function PlayerStatsComponent({ playerAddress }: PlayerStatsProps) {
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const events = useContractEvents();

  const fetchStats = async () => {
    try {
      const playerStats = await getPlayerStats(playerAddress);
      setStats(playerStats);
    } catch (error) {
      console.error("Error fetching player stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (playerAddress) {
      fetchStats();
    }
  }, [playerAddress]);

  // Refresh stats when game events occur
  useEffect(() => {
    const gameEndEvents = events.filter(event => 
      event.contract_log?.value?.action === "play" &&
      event.contract_log?.value?.data?.winner
    );
    
    if (gameEndEvents.length > 0) {
      fetchStats();
    }
  }, [events]);

  if (loading) {
    return <div className="text-sm text-gray-500">Loading stats...</div>;
  }

  if (!stats) {
    return <div className="text-sm text-red-500">Failed to load stats</div>;
  }

  const winRate = stats["total-games"] > 0 
    ? ((stats.wins / stats["total-games"]) * 100).toFixed(1) 
    : "0.0";

  return (
    <div className="p-4 rounded-lg">
      <h3 className="font-semibold text-gray-300 mb-2">Player Stats</h3>
      <div className="flex gap-4 text-sm ">
        <div>
          <span className="text-gray-300">Wins:</span>
          <span className="ml-2 font-medium text-green-400">{stats.wins}</span>
        </div>
        <div>
          <span className="text-gray-300">Losses:</span>
          <span className="ml-2 font-medium text-red-400">{stats.losses}</span>
        </div>
        <div>
          <span className="text-gray-300">Total Games:</span>
          <span className="ml-2 font-medium">{stats["total-games"]}</span>
        </div>
        <div>
          <span className="text-gray-300">Win Rate:</span>
          <span className="ml-2 font-medium text-blue-300">{winRate}%</span>
        </div>
      </div>
    </div>
  );
}