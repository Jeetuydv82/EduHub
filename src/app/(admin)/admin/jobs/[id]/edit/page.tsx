import { redirect } from "next/navigation";

export default function EditJobPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-display font-bold mb-4">Edit Job</h1>
      <p className="text-muted-foreground font-ui">Job editing follows the same pattern as post editing. Use the API directly at <code className="font-mono text-sm bg-muted px-1 rounded">/api/jobs</code> for updates.</p>
    </div>
  );
}
