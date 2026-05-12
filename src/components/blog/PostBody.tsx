import { ContentGate } from "@/components/blog/ContentGate";

interface PostBodyProps {
  content: string | null;
  showGate: boolean;
  excerpt: string;
}

export function PostBody({ content, showGate, excerpt }: PostBodyProps) {
  if (showGate) {
    return <ContentGate excerpt={excerpt} />;
  }

  if (!content) return null;

  return (
    <div className="container-narrow">
      <div
        className="prose prose-lg dark:prose-invert max-w-none article-body"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
}
