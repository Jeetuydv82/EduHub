"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { jobCreateSchema, type JobCreateInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewJobPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<JobCreateInput>({ resolver: zodResolver(jobCreateSchema), defaultValues: { status: "DRAFT" } });

  const onSubmit = async (data: JobCreateInput) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (res.ok) router.push("/admin/jobs"); else alert("Failed");
    } catch { alert("Error"); } finally { setSubmitting(false); }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3"><Button variant="ghost" size="icon" asChild><Link href="/admin/jobs"><ArrowLeft className="h-4 w-4" /></Link></Button><h1 className="text-2xl font-display font-bold">New Job</h1></div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Title</label><Input {...register("title")} />{errors.title && <p className="text-xs text-destructive mt-1">{errors.title.message}</p>}</div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Company</label><Input {...register("company")} /></div>
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Location</label><Input {...register("location")} /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Type</label><Input {...register("type")} placeholder="full-time, part-time, remote" /></div>
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Category ID</label><Input {...register("categoryId")} /></div>
        </div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Apply URL</label><Input {...register("applyUrl")} type="url" /></div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Deadline</label><Input {...register("deadline")} type="datetime-local" /></div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Description</label><Textarea {...register("description")} rows={8} />{errors.description && <p className="text-xs text-destructive mt-1">{errors.description.message}</p>}</div>
        <select {...register("status")} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-ui"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select>
        <Button type="submit" disabled={submitting}>{submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create Job</Button>
      </form>
    </div>
  );
}
