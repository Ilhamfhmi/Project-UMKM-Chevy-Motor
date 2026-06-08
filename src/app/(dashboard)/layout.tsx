"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingCart, Package, Users, BarChart3,
  Settings, Menu, Wrench, LayoutDashboard, X, LogOut,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/kasir", label: "Kasir", icon: ShoppingCart },
  { href: "/produk", label: "Produk", icon: Package },
  { href: "/pelanggan", label: "Pelanggan", icon: Users },
  { href: "/laporan", label: "Laporan", icon: BarChart3 },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

const SIDEBAR_W = 272;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentPage = navItems.find(
    (n) => pathname === n.href || (n.href !== "/dashboard" && pathname.startsWith(n.href))
  );

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", backgroundColor: "#F8FAFC" }}>

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 20, backgroundColor: "rgba(0,0,0,0.25)" }}
        />
      )}

      {/* ── SIDEBAR ── */}
      <aside
        className={!sidebarOpen ? "max-lg:-translate-x-full" : ""}
        style={{
          position: "fixed", top: 0, left: 0, bottom: 0,
          width: `${SIDEBAR_W}px`,
          backgroundColor: "#ffffff",
          borderRight: "1px solid #f0f0f5",
          display: "flex", flexDirection: "column",
          zIndex: 30, transition: "transform 0.2s ease",
        }}
      >
        {/* Branding */}
        <div style={{ padding: "32px 28px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{
              width: "52px", height: "52px", borderRadius: "18px",
              backgroundColor: "#1a7a3c",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, boxShadow: "0 4px 12px rgba(26,122,60,0.25)",
            }}>
              <Wrench style={{ width: "24px", height: "24px", color: "#fff" }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: "15px", fontWeight: 900, color: "#1a1a2e", lineHeight: 1.2, margin: 0 }}>
                Bengkel Chevy Motor
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "4px" }}>
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#22c55e", display: "inline-block", flexShrink: 0 }} />
                <p style={{ fontSize: "11px", fontWeight: 700, color: "#1a7a3c", margin: 0 }}>Sistem Kasir</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden"
              style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#c5cdd8", padding: "4px" }}
            >
              <X style={{ width: "18px", height: "18px" }} />
            </button>
          </div>
        </div>

        <div style={{ height: "1px", backgroundColor: "#f0f0f5", margin: "0 28px" }} />

        {/* Nav */}
        <nav style={{ flex: 1, padding: "20px 16px", overflowY: "auto" }}>
          <p style={{
            fontSize: "10px", fontWeight: 900, textTransform: "uppercase",
            letterSpacing: "0.12em", color: "#c5cdd8",
            padding: "0 12px", marginBottom: "10px",
          }}>
            Menu Utama
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setSidebarOpen(false)}
                  style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "12px 16px", borderRadius: "16px",
                    backgroundColor: active ? "#1a7a3c" : "transparent",
                    color: active ? "#ffffff" : "#6b7a8d",
                    fontSize: "14px", fontWeight: 700,
                    textDecoration: "none",
                    transition: "background-color 0.15s, color 0.15s",
                    boxShadow: active ? "0 4px 12px rgba(26,122,60,0.2)" : "none",
                  }}
                >
                  <Icon style={{ width: "18px", height: "18px", flexShrink: 0, color: active ? "#ffffff" : "#9aa5b4" }} />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div style={{ height: "1px", backgroundColor: "#f0f0f5", margin: "0 28px" }} />

        {/* Logout */}
        <div style={{ padding: "20px 16px" }}>
          <button style={{
            width: "100%", display: "flex", alignItems: "center", gap: "12px",
            padding: "12px 16px", borderRadius: "16px",
            backgroundColor: "#fff5f5", color: "#e53e3e",
            fontSize: "14px", fontWeight: 700,
            border: "none", cursor: "pointer",
          }}>
            <LogOut style={{ width: "18px", height: "18px", flexShrink: 0 }} />
            Logout Account
          </button>
        </div>
      </aside>

      {/* ── MAIN AREA ── */}
      <div style={{
        marginLeft: `${SIDEBAR_W}px`,
        flex: 1, display: "flex", flexDirection: "column",
        overflow: "hidden", minWidth: 0,
      }}>

        {/* Mobile hamburger */}
        <div className="lg:hidden" style={{ padding: "16px 24px", flexShrink: 0 }}>
          <button
            onClick={() => setSidebarOpen(true)}
            style={{
              padding: "8px", borderRadius: "12px",
              backgroundColor: "#ffffff", color: "#6b7a8d",
              border: "1px solid #f0f0f5", cursor: "pointer",
            }}
          >
            <Menu style={{ width: "18px", height: "18px" }} />
          </button>
        </div>

        {/* ── HEADER ── */}
        <div style={{ padding: "32px 40px 0", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div>
              <h1 style={{ fontSize: "28px", fontWeight: 700, color: "#1a1a2e", margin: 0, lineHeight: 1 }}>
                {currentPage?.label || "Dashboard"}
              </h1>
              <p style={{ fontSize: "13px", fontWeight: 400, color: "#9aa5b4", margin: "6px 0 0" }}>
                Selamat datang kembali, Admin
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{
                fontSize: "10px", fontWeight: 700, color: "#c5cdd8",
                textTransform: "uppercase", letterSpacing: "0.1em", margin: 0,
              }}>
                Live Server Time
              </p>
              <p style={{ fontSize: "13px", fontWeight: 600, color: "#4a5568", margin: "4px 0 0" }}>
                {new Date().toLocaleDateString("id-ID", {
                  weekday: "long", day: "numeric",
                  month: "long", year: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>

        {/* ── PAGE CONTENT ── */}
        <main style={{ flex: 1, overflow: "auto", padding: "32px 40px 40px", backgroundColor: "#F8FAFC" }}>
          {children}
        </main>
      </div>

      {/* Bottom Nav Mobile */}
      <nav className="lg:hidden" style={{
        position: "fixed", bottom: 0, left: 0, right: 0,
        zIndex: 10, backgroundColor: "#ffffff", borderTop: "1px solid #f0f0f5",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "8px 12px" }}>
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Link key={href} href={href} style={{
                display: "flex", flexDirection: "column", alignItems: "center",
                gap: "3px", padding: "6px 10px", borderRadius: "12px",
                color: active ? "#1a7a3c" : "#9aa5b4", textDecoration: "none",
              }}>
                <Icon style={{ width: "20px", height: "20px" }} />
                <span style={{ fontSize: "9px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}