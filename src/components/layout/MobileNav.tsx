"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useSession } from "@/hooks/useSession";
import { navItems, userNavItems } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X, LogIn, LogOut, Shield } from "lucide-react";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated, isAdmin } = useSession();

  return (
    <div className="md:hidden">
      <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label="Toggle menu" className="h-9 w-9">
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {open && (
        <div className="fixed inset-0 top-16 z-50 bg-background border-t border-rule animate-fade-in">
          <nav className="container-wide py-6 space-y-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block px-4 py-3 text-base font-ui font-medium rounded-lg transition-colors",
                  pathname === item.href ? "text-primary bg-primary/5" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {item.label}
              </Link>
            ))}

            <div className="pt-4 border-t border-rule mt-4">
              {isAuthenticated ? (
                <>
                  {userNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block px-4 py-3 text-base font-ui font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 text-base font-ui font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors"
                    >
                      <Shield className="h-4 w-4" /> Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => { signOut({ callbackUrl: "/" }); setOpen(false); }}
                    className="flex items-center gap-2 w-full px-4 py-3 text-base font-ui font-medium text-destructive rounded-lg hover:bg-muted transition-colors"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-3 text-base font-ui font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors">
                    <LogIn className="h-4 w-4" /> Sign In
                  </Link>
                  <div className="px-4 pt-2">
                    <Button variant="accent" className="w-full" asChild>
                      <Link href="/register" onClick={() => setOpen(false)}>Get Started</Link>
                    </Button>
                  </div>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
