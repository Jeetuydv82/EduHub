import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatDateShort } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Manage Users" };
export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, image: true, role: true, createdAt: true, _count: { select: { favorites: true, viewedPosts: true } } },
    orderBy: { createdAt: "desc" }, take: 100,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold">Users</h1>
      <p className="text-sm text-muted-foreground font-ui">{users.length} registered users</p>
      <div className="border border-rule rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50"><tr className="text-xs font-ui text-muted-foreground uppercase tracking-wider">
            <th className="text-left px-4 py-3">User</th>
            <th className="text-left px-4 py-3 hidden sm:table-cell">Role</th>
            <th className="text-left px-4 py-3 hidden md:table-cell">Joined</th>
            <th className="text-right px-4 py-3 hidden sm:table-cell">Activity</th>
          </tr></thead>
          <tbody className="divide-y divide-rule">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-muted/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar src={user.image} name={user.name} size="sm" />
                    <div>
                      <p className="font-ui text-sm font-medium">{user.name || "Anonymous"}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>{user.role}</Badge>
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground hidden md:table-cell">{formatDateShort(user.createdAt)}</td>
                <td className="px-4 py-3 text-right text-xs text-muted-foreground hidden sm:table-cell">
                  {user._count.favorites} favs · {user._count.viewedPosts} views
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
