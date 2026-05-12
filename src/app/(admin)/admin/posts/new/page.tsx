"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { postCreateSchema, type PostCreateInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/editor/RichTextEditor";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewPostPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [editorContent, setEditorContent] = useState("");

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<PostCreateInput>({
    resolver: zodResolver(postCreateSchema),
    defaultValues: { status: "DRAFT", featured: false, tags: [] },
  });

  const onSubmit = async (data: PostCreateInput) => {
    setSubmitting(true);
    try {
      data.content = editorContent;
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) router.push("/admin/posts");
      else alert("Failed to create post");
    } catch { alert("Error creating post"); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild><Link href="/admin/posts"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <h1 className="text-2xl font-display font-bold">New Post</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Title</label>
          <Input {...register("title")} placeholder="Article title" className="h-12 text-lg" />
          {errors.title && <p className="text-xs text-destructive mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Excerpt</label>
          <Textarea {...register("excerpt")} placeholder="Brief summary..." rows={3} />
          {errors.excerpt && <p className="text-xs text-destructive mt-1">{errors.excerpt.message}</p>}
        </div>

        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Category ID</label>
          <Input {...register("categoryId")} placeholder="Category ID (cuid)" />
          {errors.categoryId && <p className="text-xs text-destructive mt-1">{errors.categoryId.message}</p>}
        </div>

        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Cover Image URL</label>
          <Input {...register("coverImage")} placeholder="https://..." />
        </div>

        <div>
          <label className="text-sm font-ui font-medium mb-1.5 block">Content</label>
          <RichTextEditor content="" onChange={setEditorContent} />
          {errors.content && <p className="text-xs text-destructive mt-1">{errors.content.message}</p>}
        </div>

        <div className="flex items-center gap-4">
          <select {...register("status")} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-ui">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>

          <label className="flex items-center gap-2 text-sm font-ui">
            <input type="checkbox" {...register("featured")} className="rounded" />
            Featured
          </label>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={submitting}>
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Post
          </Button>
          <Button type="button" variant="outline" asChild><Link href="/admin/posts">Cancel</Link></Button>
        </div>
      </form>
    </div>
  );
}
