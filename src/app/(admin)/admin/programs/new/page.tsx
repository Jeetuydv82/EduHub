"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { programCreateSchema, type ProgramCreateInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewProgramPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<ProgramCreateInput>({ resolver: zodResolver(programCreateSchema), defaultValues: { status: "DRAFT", scholarship: false } });

  const onSubmit = async (data: ProgramCreateInput) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/programs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (res.ok) router.push("/admin/programs"); else alert("Failed");
    } catch { alert("Error"); } finally { setSubmitting(false); }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3"><Button variant="ghost" size="icon" asChild><Link href="/admin/programs"><ArrowLeft className="h-4 w-4" /></Link></Button><h1 className="text-2xl font-display font-bold">New Program</h1></div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Title</label><Input {...register("title")} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Institution</label><Input {...register("institution")} /></div>
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Level</label><Input {...register("level")} placeholder="bachelor, master, phd" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Duration</label><Input {...register("duration")} /></div>
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Category ID</label><Input {...register("categoryId")} /></div>
        </div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Apply URL</label><Input {...register("applyUrl")} type="url" /></div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Deadline</label><Input {...register("deadline")} type="datetime-local" /></div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Description</label><Textarea {...register("description")} rows={8} /></div>
        <label className="flex items-center gap-2 text-sm font-ui"><input type="checkbox" {...register("scholarship")} />Scholarship available</label>
        <select {...register("status")} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-ui"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select>
        <Button type="submit" disabled={submitting}>{submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create Program</Button>
      </form>
    </div>
  );
}
