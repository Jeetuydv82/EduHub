import { Clock } from "lucide-react";

export function ReadingTime({ minutes }: { minutes: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-ui">
      <Clock className="h-3 w-3" />
      {minutes} min read
    </span>
  );
}
