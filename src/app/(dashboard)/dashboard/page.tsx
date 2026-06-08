"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import AOS from "aos";
import "aos/dist/aos.css";
import { ShoppingCart, Package, Users, TrendingUp, Plus, RefreshCw } from "lucide-react";

interface RecentTransaksi {
  id: string;
  nomor_transaksi: string;
  total: number;
  tipe_pelanggan: string;
  metode_bayar: string;
  created_at: string;
}

const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];

export default function DashboardPage() {
  const [counts, setCounts] = useState({ produk: 0, transaksiHariIni: 0, omzetHariIni: 0, pelanggan: 0 });
  const [recentTransaksi, setRecentTransaksi] = useState<RecentTransaksi[]>([]);
  const [chartData, setChartData] = useState<number[]>(new Array(12).fill(0));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AOS.init({ duration: 600, once: true });
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const [
        { count: totalProduk },
        { count: totalPelanggan },
        { data: transaksiHariIni },
        { data: semuaTransaksi },
      ] = await Promise.all([
        supabase.from("produk").select("*", { count: "exact", head: true }),
        supabase.from("pelanggan").select("*", { count: "exact", head: true }),
        supabase.from("transaksi").select("total").gte("created_at", `${today}T00:00:00`),
        supabase.from("transaksi").select("*").order("created_at", { ascending: false }),
      ]);
      const omzet = transaksiHariIni?.reduce((a, t) => a + t.total, 0) || 0;
      const monthly = new Array(12).fill(0);
      semuaTransaksi?.forEach((t) => {
        const m = new Date(t.created_at).getMonth();
        monthly[m] += t.total;
      });
      setCounts({
        produk: totalProduk || 0,
        transaksiHariIni: transaksiHariIni?.length || 0,
        omzetHariIni: omzet,
        pelanggan: totalPelanggan || 0,
      });
      setChartData(monthly);
      setRecentTransaksi((semuaTransaksi || []).slice(0, 5));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const maxChart = Math.max(...chartData, 1);

  const card: React.CSSProperties = {
    backgroundColor: "#ffffff",
    border: "1px solid #f0f0f5",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  };

  return (
    <div style={{ fontFamily: "inherit" }}>

      {/* ── Stat Cards ── */}
      <div data-aos="fade-up" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "20px", marginBottom: "20px" }}>
        {[
          { label: "Total Produk", value: counts.produk, icon: Package, color: "#1a7a3c", bg: "#e8f5ee", href: "/produk", link: "Kelola Produk" },
          { label: "Transaksi Hari Ini", value: counts.transaksiHariIni, icon: ShoppingCart, color: "#7c3aed", bg: "#f5f3ff", href: "/kasir", link: "Buka Kasir" },
          { label: "Total Pelanggan", value: counts.pelanggan, icon: Users, color: "#0369a1", bg: "#e0f2fe", href: "/pelanggan", link: "Kelola Pelanggan" },
        ].map(({ label, value, icon: Icon, color, bg, href, link }) => (
          <div key={label} style={card}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ fontSize: "13px", fontWeight: 500, color: "#9aa5b4", margin: "0 0 6px" }}>{label}</p>
                <p style={{ fontSize: "30px", fontWeight: 700, color: "#1a1a2e", margin: 0, lineHeight: 1 }}>
                  {loading ? "—" : value.toLocaleString("id-ID")}
                </p>
              </div>
              <div style={{ width: "40px", height: "40px", borderRadius: "10px", backgroundColor: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon style={{ width: "18px", height: "18px", color }} />
              </div>
            </div>
            <Link href={href} style={{ fontSize: "11px", fontWeight: 700, color, textDecoration: "none", textTransform: "uppercase", letterSpacing: "0.06em", display: "inline-block", marginTop: "14px" }}>
              {link} →
            </Link>
          </div>
        ))}
      </div>

      {/* ── Omzet Banner ── */}
      <div data-aos="fade-up" style={{ backgroundColor: "#1a7a3c", borderRadius: "12px", padding: "20px 24px", marginBottom: "20px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 4px 16px rgba(26,122,60,0.2)" }}>
        <div>
          <p style={{ fontSize: "10px", fontWeight: 800, color: "#86efac", textTransform: "uppercase", letterSpacing: "0.12em", margin: "0 0 4px" }}>Omzet Hari Ini</p>
          <p style={{ fontSize: "26px", fontWeight: 700, color: "#ffffff", margin: 0 }}>
            {loading ? "—" : `Rp ${counts.omzetHariIni.toLocaleString("id-ID")}`}
          </p>
        </div>
        <Link href="/laporan" style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 18px", borderRadius: "10px", backgroundColor: "#ffffff", color: "#1a7a3c", fontSize: "11px", fontWeight: 700, textDecoration: "none", textTransform: "uppercase", letterSpacing: "0.06em", flexShrink: 0 }}>
          <TrendingUp style={{ width: "14px", height: "14px" }} /> Lihat Laporan
        </Link>
      </div>

      {/* ── Chart ── */}
      <div data-aos="fade-up" style={{ ...card, marginBottom: "20px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "20px" }}>
          <div>
            <h2 style={{ fontSize: "15px", fontWeight: 600, color: "#1a1a2e", margin: "0 0 3px" }}>Grafik Omzet Bulanan</h2>
            <p style={{ fontSize: "12px", color: "#9aa5b4", margin: 0 }}>Data akumulasi omzet penjualan per bulan</p>
          </div>
          <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", padding: "5px 10px", borderRadius: "8px", backgroundColor: "#e8f5ee", color: "#1a7a3c", border: "1px solid #d1e8d1" }}>
            Verified Database Data
          </span>
        </div>
        <div style={{ position: "relative", paddingTop: "8px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "200px", paddingLeft: "36px" }}>
            {chartData.map((value, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "100%", borderRadius: "4px 4px 0 0", backgroundColor: "#1a7a3c", height: `${(value / maxChart) * 170}px`, minHeight: value > 0 ? "4px" : "0px", transition: "height 0.5s ease" }} />
                <span style={{ fontSize: "9px", fontWeight: 700, color: "#c5cdd8", textTransform: "uppercase" }}>{months[i]}</span>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: "22px", display: "flex", flexDirection: "column", justifyContent: "space-between", fontSize: "9px", fontWeight: 700, color: "#c5cdd8", textTransform: "uppercase" }}>
            <span>MAX</span><span>MID</span><span>0</span>
          </div>
        </div>
      </div>

      {/* ── Bottom Grid ── */}
      <div data-aos="fade-up" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }}>

        {/* Recent Transaksi */}
        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <h3 style={{ fontSize: "10px", fontWeight: 700, color: "#1a1a2e", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>
              History Transaksi Terbaru
            </h3>
            <Link href="/kasir" style={{ fontSize: "10px", fontWeight: 800, color: "#1a7a3c", textDecoration: "none", textTransform: "uppercase" }}>
              View All →
            </Link>
          </div>
          {loading ? (
            <p style={{ fontSize: "13px", color: "#c5cdd8", textAlign: "center", padding: "32px 0" }}>Memuat data...</p>
          ) : recentTransaksi.length === 0 ? (
            <p style={{ fontSize: "13px", color: "#c5cdd8", textAlign: "center", padding: "32px 0" }}>Belum ada transaksi.</p>
          ) : recentTransaksi.map((t, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 12px", borderBottom: i < recentTransaksi.length - 1 ? "1px solid #f5f5f8" : "none" }}>
              <div style={{ flex: 1, marginRight: "12px" }}>
                <p style={{ fontSize: "12px", fontWeight: 700, color: "#1a1a2e", margin: "0 0 2px", textTransform: "uppercase" }}>{t.nomor_transaksi}</p>
                <p style={{ fontSize: "10px", fontWeight: 600, color: "#c5cdd8", margin: 0, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  {new Date(t.created_at).toLocaleDateString("id-ID")} · {t.tipe_pelanggan} · {t.metode_bayar}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <p style={{ fontSize: "13px", fontWeight: 700, color: "#1a7a3c", margin: 0 }}>Rp {t.total.toLocaleString("id-ID")}</p>
                <span style={{ fontSize: "9px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", padding: "3px 8px", borderRadius: "999px", backgroundColor: "#e8f5ee", color: "#1a7a3c", border: "1px solid #d1e8d1" }}>
                  Selesai
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* Quick Command */}
          <div style={card}>
            <h3 style={{ fontSize: "10px", fontWeight: 700, color: "#1a1a2e", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 12px", paddingBottom: "10px", borderBottom: "1px solid #f5f5f8" }}>
              Quick Command
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[
                { href: "/kasir", label: "Buka Kasir", color: "#1a7a3c", bg: "#e8f5ee" },
                { href: "/produk", label: "Tambah Produk", color: "#7c3aed", bg: "#f5f3ff" },
                { href: "/pelanggan", label: "Tambah Pelanggan", color: "#0369a1", bg: "#e0f2fe" },
              ].map(({ href, label, color, bg }) => (
                <Link key={href} href={href} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px", borderRadius: "10px", backgroundColor: "#f8fafc", textDecoration: "none" }}>
                  <div style={{ width: "30px", height: "30px", borderRadius: "8px", backgroundColor: bg, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Plus style={{ width: "14px", height: "14px", color }} />
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 800, color: "#4a5568", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Engine Status */}
          <div style={{ ...card, backgroundColor: "#f8fafc" }}>
            <h3 style={{ fontSize: "10px", fontWeight: 800, color: "#1a1a2e", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 14px" }}>
              Engine Status
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                { label: "System", value: "Operational", color: "#1a7a3c", dot: true },
                { label: "Version", value: "v1.0.0", color: "#4a5568" },
                { label: "Database", value: "Synced", color: "#0369a1" },
              ].map(({ label, value, color, dot }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "10px", borderBottom: "1px solid #eef0f5", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  <span style={{ color: "#c5cdd8" }}>{label}</span>
                  <span style={{ color, display: "flex", alignItems: "center", gap: "4px" }}>
                    {dot && <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#22c55e", display: "inline-block" }} />}
                    {value}
                  </span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                <span style={{ color: "#c5cdd8" }}>Last Sync</span>
                <span style={{ color: "#4a5568", display: "flex", alignItems: "center", gap: "4px" }}>
                  <RefreshCw style={{ width: "11px", height: "11px" }} />
                  {new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}