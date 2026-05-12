"use client";

import { Heart, Pin, Share2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFavorite } from "@/hooks/useFavorite";
import { usePin } from "@/hooks/usePin";
import { cn } from "@/lib/utils";

interface PostActionsProps {
  postId: string;
  initialFavorited?: boolean;
  initialPinned?: boolean;
  isAuthenticated: boolean;
}

export function PostActions({ postId, initialFavorited = false, initialPinned = false, isAuthenticated }: PostActionsProps) {
  const { isFavorited, isLoading: favLoading, toggleFavorite } = useFavorite(postId, initialFavorited);
  const { isPinned, isLoading: pinLoading, togglePin } = usePin(postId, initialPinned);

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ url: window.location.href, title: document.title });
    } else {
      await navigator.clipboard.writeText(window.location.href);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleFavorite}
        disabled={favLoading}
        className={cn(isFavorited && "text-red-500")}
        aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
      >
        {favLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className={cn("h-4 w-4", isFavorited && "fill-current")} />}
        <span className="ml-1.5 text-xs">{isFavorited ? "Saved" : "Save"}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={togglePin}
        disabled={pinLoading}
        className={cn(isPinned && "text-accent")}
        aria-label={isPinned ? "Unpin" : "Pin"}
      >
        {pinLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pin className={cn("h-4 w-4", isPinned && "fill-current")} />}
        <span className="ml-1.5 text-xs">{isPinned ? "Pinned" : "Pin"}</span>
      </Button>

      <Button variant="ghost" size="sm" onClick={handleShare} aria-label="Share">
        <Share2 className="h-4 w-4" />
        <span className="ml-1.5 text-xs">Share</span>
      </Button>
    </div>
  );
}
