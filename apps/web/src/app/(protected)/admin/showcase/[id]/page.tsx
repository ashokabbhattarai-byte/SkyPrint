import { ShowcaseEditor } from "@/components/admin/features/ShowcaseEditor";

export default async function AdminEditShowcasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ShowcaseEditor proofId={decodeURIComponent(id)} />;
}
