import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Sidebar } from "@/components/admin";
import { SessionProvider } from "next-auth/react";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Redirect to login if not authenticated
  if (!session?.user) {
    redirect("/admin/login");
  }

  return (
    <SessionProvider session={session}>
      <div className="min-h-screen bg-muted/30">
        <Sidebar userName={session.user.name} userRole={session.user.role} />
        <main className="lg:pl-72">
          <div className="min-h-screen p-4 pt-16 lg:p-8 lg:pt-8">
            {children}
          </div>
        </main>
      </div>
    </SessionProvider>
  );
}
