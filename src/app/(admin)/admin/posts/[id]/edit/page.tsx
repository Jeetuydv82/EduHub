"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { postUpdateSchema, type PostUpdateInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/editor/RichTextEditor";
import { Loader2, ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editorContent, setEditorContent] = useState("");
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<PostUpdateInput>({
    resolver: zodResolver(postUpdateSchema),
  });

  useEffect(() => {
    async function fetchPost() {
      const res = await fetch(`/api/posts/${params.id}`);
      if (res.ok) {
        const post = await res.json();
        reset({ title: post.title, excerpt: post.excerpt, categoryId: post.categoryId, coverImage: post.coverImage || "", status: post.status, featured: post.featured });
        setEditorContent(post.content || "");
      }
      setLoading(false);
    }
    fetchPost();
  }, [params.id, reset]);

  const onSubmit = async (data: PostUpdateInput) => {
    setSubmitting(true);
    try {
      if (editorContent) data.content = editorContent;
      const res = await fetch(`/api/posts/${params.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (res.ok) router.push("/admin/posts");
      else alert("Failed to update");
    } catch { alert("Error updating"); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    setDeleting(true);
    const res = await fetch(`/api/posts/${params.id}`, { method: "DELETE" });
    if (res.ok) router.push("/admin/posts");
    else { alert("Failed to delete"); setDeleting(false); }
  };

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild><Link href="/admin/posts"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <h1 className="text-2xl font-display font-bold">Edit Post</h1>
        </div>
        <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
          {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />} Delete
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Title</label>
          <Input {...register("title")} className="h-12 text-lg" />
          {errors.title && <p className="text-xs text-destructive mt-1">{errors.title.message}</p>}
        </div>
        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Excerpt</label>
          <Textarea {...register("excerpt")} rows={3} />
        </div>
        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Category ID</label>
          <Input {...register("categoryId")} />
        </div>
        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Cover Image URL</label>
          <Input {...register("coverImage")} />
        </div>
        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Content</label>
          <RichTextEditor content={editorContent} onChange={setEditorContent} />
        </div>
        <div className="flex items-center gap-4">
          <select {...register("status")} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-ui">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <label className="flex items-center gap-2 text-sm font-ui"><input type="checkbox" {...register("featured")} className="rounded" /> Featured</label>
        </div>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Update Post
        </Button>
      </form>
    </div>
  );
}
