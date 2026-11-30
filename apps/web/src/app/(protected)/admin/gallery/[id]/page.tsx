import { GalleryEditor } from "@/components/admin/features/GalleryEditor";

export default async function AdminEditGalleryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <GalleryEditor photoId={decodeURIComponent(id)} />;
}
