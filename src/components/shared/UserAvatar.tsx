import Image from "next/image";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  src: string | null | undefined;
  name: string | null | undefined;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-lg" };
const imgSizeMap = { sm: 32, md: 40, lg: 56 };

export function UserAvatar({ src, name, size = "md", className }: UserAvatarProps) {
  const initials = (name || "U").split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className={cn("relative rounded-full overflow-hidden bg-muted flex items-center justify-center font-ui font-semibold text-muted-foreground", sizeMap[size], className)}>
      {src ? (
        <Image src={src} alt={name || "User"} width={imgSizeMap[size]} height={imgSizeMap[size]} className="object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
