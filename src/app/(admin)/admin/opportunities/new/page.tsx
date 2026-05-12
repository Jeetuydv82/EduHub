"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { opportunityCreateSchema, type OpportunityCreateInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewOpportunityPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<OpportunityCreateInput>({ resolver: zodResolver(opportunityCreateSchema), defaultValues: { status: "DRAFT" } });

  const onSubmit = async (data: OpportunityCreateInput) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/opportunities", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (res.ok) router.push("/admin/opportunities"); else alert("Failed");
    } catch { alert("Error"); } finally { setSubmitting(false); }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3"><Button variant="ghost" size="icon" asChild><Link href="/admin/opportunities"><ArrowLeft className="h-4 w-4" /></Link></Button><h1 className="text-2xl font-display font-bold">New Opportunity</h1></div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Title</label><Input {...register("title")} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Organizer</label><Input {...register("organizer")} /></div>
          <div><label className="text-sm font-ui font-medium mb-1.5 block">Type</label><Input {...register("type")} placeholder="grant, fellowship, scholarship" /></div>
        </div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Category ID</label><Input {...register("categoryId")} /></div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Apply URL</label><Input {...register("applyUrl")} type="url" /></div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Deadline</label><Input {...register("deadline")} type="datetime-local" /></div>
        <div><label className="text-sm font-ui font-medium mb-1.5 block">Description</label><Textarea {...register("description")} rows={8} /></div>
        <select {...register("status")} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-ui"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select>
        <Button type="submit" disabled={submitting}>{submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create Opportunity</Button>
      </form>
    </div>
  );
}
