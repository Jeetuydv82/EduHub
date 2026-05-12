"use client";

import { useState, useCallback } from "react";

export function usePin(postId: string, initialPinned = false) {
  const [isPinned, setIsPinned] = useState(initialPinned);
  const [isLoading, setIsLoading] = useState(false);

  const togglePin = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/pins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });

      if (!res.ok) throw new Error("Failed to toggle pin");

      const data = (await res.json()) as { pinned: boolean };
      setIsPinned(data.pinned);
    } catch (error) {
      console.error("Pin toggle failed:", error);
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  return { isPinned, isLoading, togglePin };
}
