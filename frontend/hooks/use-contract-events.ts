"use client";

import { useEffect, useState } from "react";
import { STACKS_TESTNET } from "@stacks/network";

const CONTRACT_ADDRESS = "ST3EM8DK4VR8QWETR4C7TVNGCA98JGKYQZYN7WMMJ";
const CONTRACT_NAME = "tic-tac-toe-v2";

export function useContractEvents() {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const eventSource = new EventSource(
      `https://api.testnet.hiro.so/extended/v1/contract/${CONTRACT_ADDRESS}.${CONTRACT_NAME}/events?unanchored=true`
    );

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setEvents(prev => [data, ...prev.slice(0, 49)]); // Keep last 50 events
    };

    return () => eventSource.close();
  }, []);

  return events;
}