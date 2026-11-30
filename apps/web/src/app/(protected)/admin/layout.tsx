import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  verifyAdminToken,
  ADMIN_COOKIE_NAME,
} from "@/lib/serverAuth";

export const metadata: Metadata = {
  title: "Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const user = await verifyAdminToken(
    cookieStore.get(ADMIN_COOKIE_NAME)?.value
  );

  if (!user) {
    redirect("/admin/login");
  }

  return children;
}
