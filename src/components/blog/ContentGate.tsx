import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

interface ContentGateProps {
  excerpt: string;
}

export function ContentGate({ excerpt }: ContentGateProps) {
  const sentences = excerpt.split(/\.\s+/).filter(Boolean);
  const paragraphs = sentences.length > 1
    ? sentences.slice(0, 3).join(". ") + "."
    : excerpt;

  return (
    <div className="container-narrow relative">
      <div className="article-body text-lg text-muted-foreground leading-relaxed mb-0">
        <p>{paragraphs}</p>
      </div>

      <div className="relative -mt-24 pt-32 pb-12">
        <div className="content-gate-gradient absolute inset-x-0 top-0 h-32" />

        <div className="relative text-center bg-card border border-rule rounded-2xl p-8 sm:p-12 shadow-lg">
          <div className="flex justify-center mb-4">
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
              <Lock className="h-6 w-6 text-primary" />
            </div>
          </div>

          <h3 className="text-2xl font-display font-bold mb-2">Continue reading this article</h3>
          <p className="text-muted-foreground font-ui mb-6 max-w-md mx-auto">
            Sign in to unlock the full article and access all educational content, study programs, and opportunities.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button variant="accent" size="lg" asChild>
              <Link href="/login">Sign in to read more</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/register">Create free account</Link>
            </Button>
          </div>

          <p className="text-xs text-muted-foreground mt-4 font-ui">Free forever · No credit card required</p>
        </div>
      </div>
    </div>
  );
}
