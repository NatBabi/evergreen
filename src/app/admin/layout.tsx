import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { Sprout } from "lucide-react";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";

export const metadata = {
  title: "Evergreen Ethiopia · Nursery Admin Dashboard",
  description: "Live highland botanical nursery inventory & operations management for Evergreen Ethiopia",
  robots: "noindex, nofollow",
};

async function AdminSessionWrapper({ children }: { children: React.ReactNode }) {
  const session = await auth.session();

  // If authenticated, render full operational dashboard shell with persistent desktop sidebar and mobile drawer
  if (session) {
    return <AdminDashboardShell session={session}>{children}</AdminDashboardShell>;
  }

  // If unauthenticated (e.g. on /admin/login), show the focused, clean login portal shell
  return (
    <div className="min-h-screen bg-[#071B14] text-ivory flex flex-col font-sans selection:bg-leaf selection:text-ivory">
      {/* Focused Login Header */}
      <header className="sticky top-0 z-40 bg-[#071B14]/90 backdrop-blur-md border-b border-ivory/10 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/admin/plants" className="flex items-center gap-2.5">
            <div className="relative w-8 h-8 rounded-full overflow-hidden bg-forest/40 border border-ivory/20 flex items-center justify-center shrink-0">
              <Image
                src="/logo-evergreen.png"
                alt="Evergreen Seal"
                width={28}
                height={28}
                className="object-contain"
                priority
              />
            </div>
            <div>
              <div className="font-heading font-extrabold text-sm sm:text-base tracking-tight leading-none">
                <span>evergreen</span>
                <span className="font-serif italic font-normal text-leaf ml-1">ethiopia</span>
              </div>
              <span className="text-[10px] font-mono text-leaf uppercase tracking-wider block mt-0.5">
                Nursery Manager
              </span>
            </div>
          </Link>

          <div className="text-xs font-mono text-leaf flex items-center gap-1.5 bg-forest/40 px-3 py-1.5 rounded-full border border-ivory/10">
            <Sprout className="w-4 h-4" />
            <span>Secure Portal</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 pb-24 sm:pb-12">
        {children}
      </main>

      {/* Subtle Bottom Status Bar */}
      <footer className="border-t border-ivory/10 py-3 px-4 text-center text-xs font-mono text-ivory/40">
        Evergreen Ethiopia Botanical Nursery · Bishoftu / Addis Ababa · Private Administration
      </footer>
    </div>
  );
}

function AdminLayoutSkeleton() {
  return (
    <div className="min-h-screen bg-[#071B14] text-ivory flex flex-col font-sans">
      <div className="h-14 border-b border-ivory/10 bg-[#071B14]/90 animate-pulse" />
      <div className="flex-1 p-6 max-w-7xl mx-auto w-full">
        <div className="h-28 rounded-2xl bg-forest/20 animate-pulse mb-6" />
        <div className="h-64 rounded-2xl bg-forest/20 animate-pulse" />
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLayoutSkeleton />}>
      <AdminSessionWrapper>{children}</AdminSessionWrapper>
    </Suspense>
  );
}
