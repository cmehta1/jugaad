import { levelOf, scoreOf, type Level } from "@/lib/levels";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function LevelBadge({
  level,
  approvedCount,
  upvotesReceived,
  showHindi = false,
  className,
}: {
  level?: Level;
  approvedCount?: number;
  upvotesReceived?: number;
  showHindi?: boolean;
  className?: string;
}) {
  const resolved = level ?? levelOf(scoreOf(approvedCount ?? 0, upvotesReceived ?? 0));
  return (
    <Badge tint={resolved.tint} className={cn("gap-1", className)}>
      <span aria-hidden>{resolved.emoji}</span>
      {resolved.name}
      {showHindi && <span className="font-deva opacity-70">{resolved.hindi}</span>}
    </Badge>
  );
}
