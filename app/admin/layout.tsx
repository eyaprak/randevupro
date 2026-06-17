import { Toaster } from "sonner";
import AdminSidebar from "@/components/admin/Sidebar";
import LoginForm from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Tum /admin sayfalari bu kapidan gecer: gecerli oturum cerezi yoksa
// yalnizca giris ekrani gosterilir. API uclari ayrica kendi 401 kontrolunu yapar.
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authed = await isAdmin();

  return (
    <div className="min-h-screen bg-paper text-coal font-body">
      {authed ? (
        <div className="flex flex-col md:flex-row min-h-screen">
          <AdminSidebar />
          <div className="flex-1 min-w-0 p-4 sm:p-6 md:p-10">{children}</div>
        </div>
      ) : (
        <LoginForm />
      )}
      {/* Admin toast'lari: acik zemin, durum rengine gore ince sol serit */}
      <Toaster position="top-right" toastOptions={{ className: "toast-admin" }} />
    </div>
  );
}
