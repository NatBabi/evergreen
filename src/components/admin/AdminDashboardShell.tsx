"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Sprout,
  LogOut,
  ExternalLink,
  ShieldCheck,
  Menu,
  X,
  MessageCircle,
  Layers,
  Truck,
  KeyRound,
  Store,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { AdminSessionPayload } from "@/lib/auth";

interface AdminDashboardShellProps {
  children: React.ReactNode;
  session: AdminSessionPayload;
}

export function AdminDashboardShell({ children, session }: AdminDashboardShellProps) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileNavOpen]);

  const handleLogout = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
        headers: { Accept: "application/json" },
      });
    } catch (err) {
      console.error("Logout request error:", err);
    } finally {
      window.location.href = "/admin/login";
    }
  };

  const navItems = [
    {
      label: "Plant Inventory",
      href: "/admin/plants",
      icon: Sprout,
      badge: "Live",
      badgeColor: "bg-leaf/20 text-leaf border-leaf/30",
    },
    {
      label: "WhatsApp Inquiries",
      href: "/admin/plants#inquiries",
      icon: MessageCircle,
      badge: "148",
      badgeColor: "bg-emerald-950/60 text-emerald-300 border-emerald-500/30",
    },
    {
      label: "Categories & Tags",
      href: "/admin/plants#categories",
      icon: Layers,
    },
    {
      label: "Addis Delivery Hub",
      href: "/admin/plants#delivery-routes",
      icon: Truck,
    },
    {
      label: "Security & Password",
      href: "/admin/change-password",
      icon: KeyRound,
    },
  ];

  const isNavItemActive = (href: string) =>
    pathname === href ||
    (href === "/admin/plants" && pathname.startsWith("/admin/plants"));

  return (
    <div className="min-h-dvh bg-[#071B14] text-ivory flex flex-col lg:flex-row font-sans selection:bg-leaf selection:text-ivory">
      {/* Mobile Top App Bar (visible on < lg) */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#071B14]/95 border-b border-ivory/10 px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="size-10 rounded-full bg-forest/50 hover:bg-forest text-ivory/90 border border-ivory/10 flex items-center justify-center shrink-0 transition-colors"
            aria-label={mobileNavOpen ? "Close navigation drawer" : "Toggle Navigation Drawer"}
            aria-expanded={mobileNavOpen}
            aria-controls="admin-mobile-drawer"
          >
            {mobileNavOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>

          <Link href="/admin/plants" className="flex items-center gap-2 min-w-0">
            <div className="relative size-8 rounded-full overflow-hidden bg-forest/40 border border-ivory/20 flex items-center justify-center shrink-0">
              <Image
                src="/logo-evergreen.png"
                alt="Evergreen Seal"
                width={24}
                height={24}
                className="object-contain"
                priority
              />
            </div>
            <div className="leading-tight truncate">
              <span className="font-heading font-extrabold text-sm text-ivory">evergreen</span>
              <span className="font-serif italic text-leaf text-xs ml-1">ethiopia</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/plants"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 min-h-10 rounded-full bg-forest/50 hover:bg-forest text-ivory/80 hover:text-ivory border border-ivory/10 text-xs flex items-center gap-2 transition-colors"
            title="View Live Public Catalog"
            aria-label="View live public catalog"
          >
            <ExternalLink className="size-4 text-leaf" aria-hidden="true" />
            <span className="text-xs font-mono hidden sm:inline">Store</span>
          </Link>

          <form action="/api/admin/auth/logout" method="POST" onSubmit={handleLogout}>
            <button
              type="submit"
              disabled={loggingOut}
              className="size-10 rounded-full bg-forest/50 hover:bg-red-950/60 text-ivory/80 hover:text-red-300 border border-ivory/10 transition-colors flex items-center justify-center disabled:opacity-50"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </header>

      {/* Mobile Slide-over Drawer Overlay */}
      {mobileNavOpen && (
        <div
          id="admin-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Nursery operations navigation"
          className="fixed inset-0 z-50 bg-black/70 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="fixed inset-y-0 left-0 h-dvh w-72 max-w-[85vw] bg-[#071B14] border-r border-ivory/15 p-5 flex flex-col justify-between shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-ivory/10 gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative size-8 rounded-full overflow-hidden bg-forest/40 border border-ivory/20 flex items-center justify-center shrink-0">
                    <Image
                      src="/logo-evergreen.png"
                      alt="Evergreen Seal"
                      width={28}
                      height={28}
                      className="object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-heading font-extrabold text-sm text-ivory truncate">
                      <span>evergreen</span>
                      <span className="font-serif italic text-leaf ml-1">ethiopia</span>
                    </div>
                    <span className="text-[10px] font-mono text-leaf uppercase block">
                      Nursery Manager
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="size-9 rounded-full hover:bg-forest/50 text-ivory/70 hover:text-ivory flex items-center justify-center shrink-0 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              {/* Facility Hub Switcher */}
              <div className="p-3 rounded-2xl bg-forest/30 border border-ivory/10">
                <div className="flex items-center justify-between text-xs font-semibold text-ivory gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Store className="size-4 text-leaf shrink-0" aria-hidden="true" />
                    <span className="truncate">Addis & Bishoftu Hub</span>
                  </div>
                  <span className="size-2 rounded-full bg-leaf shrink-0" aria-hidden="true" />
                </div>
                <p className="text-[11px] font-mono text-ivory/50 mt-1 pl-6 text-pretty">
                  2,350M Elevation · Central Staging
                </p>
              </div>

              {/* Navigation Menu */}
              <nav className="space-y-2" aria-label="Mobile nursery operations">
                <span className="text-[10px] font-mono uppercase text-ivory/40 px-3 block">
                  Nursery Operations
                </span>
                {navItems.map((item) => {
                  const isActive = isNavItemActive(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={`flex items-center justify-between gap-2 px-4 py-2.5 min-h-11 rounded-full text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-leaf text-white font-semibold shadow-sm"
                          : "text-ivory/80 hover:bg-forest/50 hover:text-ivory"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`size-4 shrink-0 ${isActive ? "text-white" : "text-leaf"}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 tabular-nums ${
                            isActive ? "bg-white/20 text-white border-white/30" : item.badgeColor
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Profile in Mobile Drawer */}
            <div className="pt-4 border-t border-ivory/10 space-y-3">
              <div className="flex items-center gap-3 px-1">
                <div className="size-9 rounded-full bg-forest border border-ivory/20 flex items-center justify-center text-xs font-heading font-bold text-leaf shrink-0">
                  EE
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-ivory truncate">{session.email}</p>
                  <p className="text-[10px] font-mono text-leaf uppercase">Owner Portal</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  href="/plants"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center py-2 px-3 min-h-10 rounded-full bg-forest/40 hover:bg-forest text-xs font-medium text-ivory/90 border border-ivory/10 transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink className="size-3.5 text-leaf" aria-hidden="true" />
                  <span>Public Catalog</span>
                </Link>

                <form action="/api/admin/auth/logout" method="POST" onSubmit={handleLogout} className="shrink-0">
                  <button
                    type="submit"
                    disabled={loggingOut}
                    className="size-10 rounded-full bg-red-950/40 hover:bg-red-950/70 text-red-300 border border-red-500/20 transition-colors flex items-center justify-center disabled:opacity-50"
                    title="Log Out"
                    aria-label="Log out"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expandable / Collapsible Left Sidebar on Desktop (lg and up) */}
      <aside
        id="admin-desktop-sidebar"
        aria-label="Desktop nursery sidebar"
        className={`hidden lg:flex flex-col justify-between shrink-0 bg-[#071B14] border-r border-ivory/10 h-dvh sticky top-0 z-30 ${
          sidebarCollapsed ? "w-20 p-3 items-center" : "w-72 p-5"
        }`}
      >
        <div className={`space-y-6 ${sidebarCollapsed ? "w-full flex flex-col items-center" : ""}`}>
          {/* Brand Header + Collapse/Expand Toggle Button */}
          <div
            className={`flex items-center ${
              sidebarCollapsed ? "flex-col gap-3 w-full" : "justify-between gap-2"
            }`}
          >
            <Link
              href="/admin/plants"
              className="flex items-center gap-3 group min-w-0"
              title="Evergreen Ethiopia Nursery Manager"
              aria-label={sidebarCollapsed ? "Evergreen Ethiopia Nursery Manager" : undefined}
            >
              <div className="relative size-9 rounded-full overflow-hidden bg-forest/50 border border-ivory/20 flex items-center justify-center shrink-0 group-hover:border-leaf transition-colors">
                <Image
                  src="/logo-evergreen.png"
                  alt="Evergreen Ethiopia Seal"
                  width={32}
                  height={32}
                  className="object-contain"
                  priority
                />
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="font-heading font-extrabold text-base leading-none text-ivory truncate">
                    <span>evergreen</span>
                    <span className="font-serif italic font-normal text-leaf ml-1">ethiopia</span>
                  </div>
                  <span className="text-[10px] font-mono text-leaf uppercase block mt-1">
                    Nursery Manager
                  </span>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="size-9 rounded-full bg-forest/40 hover:bg-forest text-ivory/80 hover:text-ivory border border-ivory/10 flex items-center justify-center shrink-0 transition-colors"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!sidebarCollapsed}
              aria-controls="admin-desktop-sidebar"
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="size-4 text-leaf" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="size-4 text-ivory/70" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Facility Hub Switcher */}
          {sidebarCollapsed ? (
            <div
              className="relative size-10 rounded-full bg-forest/30 border border-ivory/10 flex items-center justify-center text-leaf"
              title="Addis & Bishoftu Hub · 2,350M Active"
            >
              <Store className="size-4" aria-hidden="true" />
              <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-leaf border-2 border-[#071B14]" />
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-forest/30 border border-ivory/10 hover:border-ivory/25 transition-colors group">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="size-6 rounded-full bg-leaf/20 flex items-center justify-center text-leaf border border-leaf/30 shrink-0">
                    <Store className="size-3.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ivory group-hover:text-leaf transition-colors truncate">
                      Addis & Bishoftu Hub
                    </p>
                  </div>
                </div>
                <ChevronDown className="size-3.5 text-ivory/40 group-hover:text-ivory transition-colors shrink-0" aria-hidden="true" />
              </div>
              <div className="mt-2 pt-2 border-t border-ivory/10 flex items-center justify-between text-[10px] font-mono text-ivory/50">
                <span>2,350M Elevation</span>
                <span className="flex items-center gap-1 text-leaf font-semibold">
                  <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
                  Active
                </span>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav
            className={`space-y-2 ${sidebarCollapsed ? "w-full flex flex-col items-center" : ""}`}
            aria-label="Desktop nursery operations"
          >
            {!sidebarCollapsed && (
              <span className="text-[10px] font-mono uppercase text-ivory/40 px-4 block mb-1">
                Operations
              </span>
            )}

            {navItems.map((item) => {
              const isActive = isNavItemActive(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  title={item.label}
                  aria-label={sidebarCollapsed ? item.label : undefined}
                  className={`relative flex items-center rounded-full text-xs font-medium transition-colors group ${
                    sidebarCollapsed
                      ? "size-11 justify-center"
                      : "justify-between gap-2 px-4 py-2.5 min-h-10"
                  } ${
                    isActive
                      ? "bg-leaf text-white font-semibold shadow-sm"
                      : "text-ivory/70 hover:bg-forest/40 hover:text-ivory"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`size-4 shrink-0 transition-colors ${
                        isActive ? "text-white" : "text-leaf"
                      }`}
                      aria-hidden="true"
                    />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!sidebarCollapsed && item.badge && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                        isActive ? "bg-white/20 text-white border-white/30" : item.badgeColor
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {sidebarCollapsed && item.badge && !isActive && (
                    <span className="absolute top-2 right-2 size-1.5 rounded-full bg-leaf" aria-hidden="true" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile Card */}
        <div className={`pt-4 border-t border-ivory/10 space-y-3 ${sidebarCollapsed ? "w-full flex flex-col items-center" : ""}`}>
          {sidebarCollapsed ? (
            <div
              className="size-9 rounded-full bg-leaf/20 border border-leaf/40 flex items-center justify-center text-xs font-heading font-bold text-leaf"
              title={`${session.email} · Nursery Owner`}
            >
              EE
            </div>
          ) : (
            <div className="flex items-center gap-3 p-2 rounded-2xl bg-forest/20 border border-ivory/10">
              <div className="size-8 rounded-full bg-leaf/20 border border-leaf/40 flex items-center justify-center text-xs font-heading font-bold text-leaf shrink-0">
                EE
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-ivory truncate">{session.email}</p>
                <div className="flex items-center gap-1 text-[10px] font-mono text-leaf">
                  <ShieldCheck className="size-3 text-leaf shrink-0" aria-hidden="true" />
                  <span>Nursery Owner</span>
                </div>
              </div>
            </div>
          )}

          <div className={`flex items-center gap-2 ${sidebarCollapsed ? "flex-col" : ""}`}>
            <Link
              href="/plants"
              target="_blank"
              rel="noopener noreferrer"
              className={`rounded-full bg-forest/40 hover:bg-forest text-xs font-medium text-ivory/90 border border-ivory/10 transition-colors flex items-center justify-center ${
                sidebarCollapsed ? "size-10" : "flex-1 py-2 px-3 min-h-9 gap-2"
              }`}
              title="Open Public Catalog"
              aria-label="Open public catalog"
            >
              <ExternalLink className="size-3.5 text-leaf shrink-0" aria-hidden="true" />
              {!sidebarCollapsed && <span>Public Store</span>}
            </Link>

            <form action="/api/admin/auth/logout" method="POST" onSubmit={handleLogout} className="shrink-0">
              <button
                type="submit"
                disabled={loggingOut}
                className="size-10 rounded-full bg-forest/40 hover:bg-red-950/70 text-ivory/70 hover:text-red-300 border border-ivory/10 transition-colors flex items-center justify-center disabled:opacity-50"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Admin View Content */}
      <main className="flex-1 min-w-0 overflow-x-clip bg-[#071B14] p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full pb-24 lg:pb-12">
        {children}
      </main>
    </div>
  );
}
