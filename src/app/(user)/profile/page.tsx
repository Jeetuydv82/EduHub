import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Calendar, Heart, Pin, Users } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true, name: true, email: true, image: true, bio: true, role: true, createdAt: true,
      _count: { select: { favorites: true, pins: true, followers: true, following: true } },
    },
  });

  if (!user) return null;

  return (
    <div className="py-12 container-narrow">
      <div className="flex items-start gap-6 mb-8">
        <UserAvatar src={user.image} name={user.name} size="lg" />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-display font-bold">{user.name || "Anonymous"}</h1>
            <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>{user.role}</Badge>
          </div>
          <p className="text-sm text-muted-foreground font-ui">{user.email}</p>
          {user.bio && <p className="text-sm mt-2 font-body">{user.bio}</p>}
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2 font-ui">
            <Calendar className="h-3 w-3" /> Joined {formatDate(user.createdAt)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Favorites", value: user._count.favorites, icon: Heart },
          { label: "Pins", value: user._count.pins, icon: Pin },
          { label: "Followers", value: user._count.followers, icon: Users },
          { label: "Following", value: user._count.following, icon: Users },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="p-4 border border-rule rounded-xl text-center">
            <Icon className="h-5 w-5 mx-auto text-muted-foreground mb-2" />
            <p className="text-2xl font-display font-bold">{value}</p>
            <p className="text-xs text-muted-foreground font-ui">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
