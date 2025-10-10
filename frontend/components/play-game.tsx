"use client";

import { Game, Move, getGame } from "@/lib/contract";
import { GameBoard } from "./game-board";
import { abbreviateAddress, explorerAddress, formatStx } from "@/lib/stx-utils";
import Link from "next/link";
import { useStacks } from "@/hooks/use-stacks";
import { useContractEvents } from "@/hooks/use-contract-events";
import { useState, useEffect } from "react";

interface PlayGameProps {
  game: Game;
}

export function PlayGame({ game }: PlayGameProps) {
  const { userData, txStatus, handleJoinGame, handlePlayGame } = useStacks();
  const events = useContractEvents();
  const [board, setBoard] = useState(game.board);
  const [playedMoveIndex, setPlayedMoveIndex] = useState(-1);
  const [gameState, setGameState] = useState(game);

  const userAddress = userData?.profile?.stxAddress?.testnet;
  const isPlayerOne = userAddress === gameState["player-one"];
  const isPlayerTwo = userAddress === gameState["player-two"];

  const isJoinable = gameState["player-two"] === null && !isPlayerOne;
  const isJoinedAlready = isPlayerOne || isPlayerTwo;
  const nextMove = gameState["is-player-one-turn"] ? Move.X : Move.O;
  const isMyTurn =
    (gameState["is-player-one-turn"] && isPlayerOne) ||
    (!gameState["is-player-one-turn"] && isPlayerTwo);
  const isGameOver = gameState.winner !== null;

  function onCellClick(index: number) {
    const tempBoard = [...gameState.board];
    tempBoard[index] = nextMove;
    setBoard(tempBoard);
    setPlayedMoveIndex(index);
  }

  // Listen for game events and update game state
  useEffect(() => {
    const gameEvents = events.filter(event => {
      const action = event.contract_log?.value?.action;
      const eventData = event.contract_log?.value?.data;
      return (action === "join-game" || action === "play") && eventData;
    });
    
    if (gameEvents.length > 0) {
      const latestEvent = gameEvents[0];
      const eventData = latestEvent.contract_log.value.data;
      setGameState(eventData);
      setBoard(eventData.board);
    }
  }, [events]);

  // Update local game state
  useEffect(() => {
    setGameState(game);
    setBoard(game.board);
  }, [game]);

  // Refresh game data every second
  useEffect(() => {
    const interval = setInterval(async () => {
      const updatedGame = await getGame(game.id);
      if (updatedGame) {
        setGameState(updatedGame);
        setBoard(updatedGame.board);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [game.id]);

  if (!userData) return null;

  return (
    <div className="flex flex-col gap-4 w-[400px]">
      <GameBoard
        board={board}
        onCellClick={onCellClick}
        nextMove={nextMove}
        cellClassName="size-32 text-6xl"
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-500">Bet Amount: </span>
          <span>{formatStx(gameState["bet-amount"])} STX</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-500">Player One: </span>
          <Link
            href={explorerAddress(gameState["player-one"])}
            target="_blank"
            className="hover:underline"
          >
            {abbreviateAddress(gameState["player-one"])}
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-500">Player Two: </span>
          {gameState["player-two"] ? (
            <Link
              href={explorerAddress(gameState["player-two"])}
              target="_blank"
              className="hover:underline"
            >
              {abbreviateAddress(gameState["player-two"])}
            </Link>
          ) : (
            <span>Nobody</span>
          )}
        </div>

        {gameState["winner"] && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-gray-500">Winner: </span>
            <Link
              href={explorerAddress(gameState["winner"])}
              target="_blank"
              className="hover:underline"
            >
              {abbreviateAddress(gameState["winner"])}
            </Link>
          </div>
        )}
      </div>

      {txStatus && (
        <div className="p-3 bg-blue-900 border border-blue-700 rounded text-center">
          {txStatus}
        </div>
      )}

      {isJoinable && (
        <button
          onClick={() => handleJoinGame(gameState.id, playedMoveIndex, nextMove)}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
          disabled={!!txStatus}
        >
          {txStatus ? "Processing..." : "Join Game"}
        </button>
      )}

      {isMyTurn && (
        <button
          onClick={() => handlePlayGame(gameState.id, playedMoveIndex, nextMove)}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
          disabled={!!txStatus}
        >
          {txStatus ? "Processing..." : "Play"}
        </button>
      )}

      {isJoinedAlready && !isMyTurn && !isGameOver && (
        <div className="text-gray-500">Waiting for opponent to play...</div>
      )}
    </div>
  );
}
