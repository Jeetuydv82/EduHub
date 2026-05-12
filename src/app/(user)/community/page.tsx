import { prisma } from "@/lib/prisma";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { Users } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Community" };

export default async function CommunityPage() {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, image: true, bio: true, createdAt: true, _count: { select: { followers: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="py-12 container-wide">
      <h1 className="text-3xl font-display font-bold mb-2">Community</h1>
      <p className="text-muted-foreground font-ui mb-8">Connect with fellow learners</p>

      {users.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((user) => (
            <div key={user.id} className="p-5 border border-rule rounded-xl bg-card flex items-start gap-4">
              <UserAvatar src={user.image} name={user.name} />
              <div className="flex-1 min-w-0">
                <h3 className="font-ui font-medium text-sm truncate">{user.name || "Anonymous"}</h3>
                {user.bio && <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{user.bio}</p>}
                <p className="text-xs text-muted-foreground mt-1">{user._count.followers} followers</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<Users className="h-6 w-6 text-muted-foreground" />} title="No users yet" description="Be the first to join the community!" />
      )}
    </div>
  );
}
