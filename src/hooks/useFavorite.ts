"use client";

import { useState, useCallback } from "react";

export function useFavorite(postId: string, initialFavorited = false) {
  const [isFavorited, setIsFavorited] = useState(initialFavorited);
  const [isLoading, setIsLoading] = useState(false);

  const toggleFavorite = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });

      if (!res.ok) throw new Error("Failed to toggle favorite");

      const data = (await res.json()) as { favorited: boolean };
      setIsFavorited(data.favorited);
    } catch (error) {
      console.error("Favorite toggle failed:", error);
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  return { isFavorited, isLoading, toggleFavorite };
}
