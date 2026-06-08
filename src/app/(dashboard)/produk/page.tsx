"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Produk, Kategori } from "@/types";
import {
  Plus, Search, Edit2, Trash2, X, Save,
  ChevronLeft, Package, Droplets, Wrench,
  Car, Zap, Circle, Star, Settings,
} from "lucide-react";

const GREEN = "#1a7a3c";
const GREEN_LIGHT = "#e8f5ee";
const GREEN_BORDER = "#d1e8d1";
const BORDER = "#f0f0f5";
const BG = "#ffffff";
const BG_SURFACE = "#f8fafc";
const TEXT = "#1a1a2e";
const MUTED = "#9aa5b4";

const card: React.CSSProperties = {
  backgroundColor: BG,
  border: `1px solid ${BORDER}`,
  borderRadius: "14px",
  boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
};

// Icon & warna per kategori
const kategoriMeta: Record<string, { icon: React.ReactNode; color: string; bg: string; desc: string }> = {
  "Oli": { icon: <Droplets style={{ width: "32px", height: "32px" }} />, color: "#d97706", bg: "#fffbeb", desc: "Oli mesin, gardan, transmisi" },
  "Sparepart Motor": { icon: <Settings style={{ width: "32px", height: "32px" }} />, color: "#7c3aed", bg: "#f5f3ff", desc: "Suku cadang sepeda motor" },
  "Sparepart Mobil": { icon: <Car style={{ width: "32px", height: "32px" }} />, color: "#0369a1", bg: "#e0f2fe", desc: "Suku cadang mobil" },
  "Aki": { icon: <Zap style={{ width: "32px", height: "32px" }} />, color: "#dc2626", bg: "#fef2f2", desc: "Aki motor dan mobil" },
  "Ban": { icon: <Circle style={{ width: "32px", height: "32px" }} />, color: "#1a1a2e", bg: "#f1f5f9", desc: "Ban motor dan mobil" },
  "Aksesoris": { icon: <Star style={{ width: "32px", height: "32px" }} />, color: "#db2777", bg: "#fdf2f8", desc: "Aksesoris motor dan mobil" },
  "Alat Servis": { icon: <Wrench style={{ width: "32px", height: "32px" }} />, color: GREEN, bg: GREEN_LIGHT, desc: "Peralatan servis bengkel" },
};

const emptyForm = {
  nama: "", kode: "", satuan: "pcs",
  harga_umum: 0, harga_bengkel: 0,
  stok: 0, stok_minimum: 5, kategori_id: "",
};

export default function ProdukPage() {
  const [produkList, setProdukList] = useState<Produk[]>([]);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [kategoriAktif, setKategoriAktif] = useState<Kategori | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: produk }, { data: kategori }] = await Promise.all([
      supabase.from("produk").select("*, kategori(*)").order("nama"),
      supabase.from("kategori").select("*").order("nama"),
    ]);
    setProdukList(produk || []);
    setKategoriList(kategori || []);
    setLoading(false);
  };

  const openTambah = () => {
    setEditId(null);
    setForm({ ...emptyForm, kategori_id: kategoriAktif?.id || "" });
    setShowModal(true);
  };

  const openEdit = (p: Produk) => {
    setEditId(p.id);
    setForm({
      nama: p.nama, kode: p.kode, satuan: p.satuan,
      harga_umum: p.harga_umum, harga_bengkel: p.harga_bengkel,
      stok: p.stok, stok_minimum: p.stok_minimum,
      kategori_id: p.kategori_id,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nama || !form.kode || !form.kategori_id) return;
    setSaving(true);
    if (editId) {
      await supabase.from("produk").update(form).eq("id", editId);
    } else {
      await supabase.from("produk").insert(form);
    }
    setSaving(false);
    setShowModal(false);
    fetchData();
  };

  const handleHapus = async (id: string) => {
    if (!confirm("Hapus produk ini?")) return;
    await supabase.from("produk").delete().eq("id", id);
    fetchData();
  };

  const produkFiltered = produkList.filter((p) => {
    const matchKategori = kategoriAktif ? p.kategori_id === kategoriAktif.id : true;
    const matchSearch = p.nama.toLowerCase().includes(search.toLowerCase()) ||
      p.kode.toLowerCase().includes(search.toLowerCase());
    return matchKategori && matchSearch;
  });

  const jumlahPerKategori = (id: string) => produkList.filter((p) => p.kategori_id === id).length;

  return (
    <div>

      {/* ── VIEW 1: Grid Kategori ── */}
      {!kategoriAktif ? (
        <div>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
            <div>
              <p style={{ fontSize: "13px", color: MUTED, margin: "4px 0 0" }}>
                {kategoriList.length} kategori · {produkList.length} total produk
              </p>
            </div>
            <button
              onClick={() => { setKategoriAktif(null); setShowModal(true); setEditId(null); setForm(emptyForm); }}
              style={{
                display: "flex", alignItems: "center", gap: "8px",
                padding: "10px 18px", borderRadius: "10px",
                backgroundColor: GREEN, color: "#fff",
                fontSize: "13px", fontWeight: 700,
                border: "none", cursor: "pointer",
              }}
            >
              <Plus style={{ width: "15px", height: "15px" }} /> Tambah Produk
            </button>
          </div>

          {/* Grid Kategori */}
          {loading ? (
            <p style={{ fontSize: "13px", color: MUTED, textAlign: "center", padding: "40px 0" }}>Memuat data...</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "16px" }}>
              {kategoriList.map((k) => {
                const meta = kategoriMeta[k.nama] || { icon: <Package style={{ width: "32px", height: "32px" }} />, color: GREEN, bg: GREEN_LIGHT, desc: k.deskripsi || "" };
                const jumlah = jumlahPerKategori(k.id);
                return (
                  <button
                    key={k.id}
                    onClick={() => setKategoriAktif(k)}
                    style={{
                      ...card, padding: "24px 20px",
                      textAlign: "left", cursor: "pointer",
                      border: `1px solid ${BORDER}`,
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = meta.color + "40";
                      (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-3px)";
                      (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 8px 24px ${meta.color}15`;
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = BORDER;
                      (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                      (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 1px 4px rgba(0,0,0,0.05)";
                    }}
                  >
                    {/* Icon */}
                    <div style={{
                      width: "56px", height: "56px", borderRadius: "16px",
                      backgroundColor: meta.bg,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      marginBottom: "14px", color: meta.color,
                    }}>
                      {meta.icon}
                    </div>

                    {/* Nama */}
                    <p style={{ fontSize: "14px", fontWeight: 800, color: TEXT, margin: "0 0 4px" }}>
                      {k.nama}
                    </p>

                    {/* Desc */}
                    <p style={{ fontSize: "11px", color: MUTED, margin: "0 0 12px", lineHeight: 1.4 }}>
                      {meta.desc}
                    </p>

                    {/* Badge jumlah */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{
                        fontSize: "11px", fontWeight: 700,
                        padding: "3px 10px", borderRadius: "999px",
                        backgroundColor: meta.bg, color: meta.color,
                        border: `1px solid ${meta.color}30`,
                      }}>
                        {jumlah} produk
                      </span>
                      <span style={{ fontSize: "16px", color: MUTED }}>→</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

      ) : (

        /* ── VIEW 2: Produk dalam Kategori ── */
        <div>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <button
                onClick={() => { setKategoriAktif(null); setSearch(""); }}
                style={{
                  display: "flex", alignItems: "center", gap: "6px",
                  padding: "8px 14px", borderRadius: "10px",
                  backgroundColor: BG_SURFACE, color: TEXT,
                  fontSize: "12px", fontWeight: 700,
                  border: `1px solid ${BORDER}`, cursor: "pointer",
                }}
              >
                <ChevronLeft style={{ width: "14px", height: "14px" }} /> Kembali
              </button>

              {/* Breadcrumb */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {(() => {
                  const meta = kategoriMeta[kategoriAktif.nama] || { color: GREEN, bg: GREEN_LIGHT };
                  return (
                    <div style={{
                      width: "32px", height: "32px", borderRadius: "8px",
                      backgroundColor: meta.bg, color: meta.color,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <Package style={{ width: "16px", height: "16px" }} />
                    </div>
                  );
                })()}
                <div>
                  <p style={{ fontSize: "15px", fontWeight: 800, color: TEXT, margin: 0 }}>
                    {kategoriAktif.nama}
                  </p>
                  <p style={{ fontSize: "11px", color: MUTED, margin: 0 }}>
                    {produkFiltered.length} produk
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={openTambah}
              style={{
                display: "flex", alignItems: "center", gap: "8px",
                padding: "10px 18px", borderRadius: "10px",
                backgroundColor: GREEN, color: "#fff",
                fontSize: "13px", fontWeight: 700,
                border: "none", cursor: "pointer",
              }}
            >
              <Plus style={{ width: "15px", height: "15px" }} /> Tambah Produk
            </button>
          </div>

          {/* Search */}
          <div style={{ position: "relative", marginBottom: "16px" }}>
            <Search style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "16px", height: "16px", color: MUTED }} />
            <input
              type="text"
              placeholder={`Cari di ${kategoriAktif.nama}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%", paddingLeft: "38px", paddingRight: "14px",
                paddingTop: "10px", paddingBottom: "10px",
                fontSize: "13px", borderRadius: "10px",
                border: `1px solid ${BORDER}`,
                backgroundColor: BG, color: TEXT,
                outline: "none", boxSizing: "border-box",
              }}
            />
          </div>

          {/* Tabel */}
          <div style={{ ...card, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ backgroundColor: BG_SURFACE, borderBottom: `1px solid ${BORDER}` }}>
                  {["Kode", "Nama Produk", "Harga Umum", "Harga Bengkel", "Stok", "Aksi"].map((h) => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "10px", fontWeight: 800, color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} style={{ padding: "40px", textAlign: "center", color: MUTED, fontSize: "13px" }}>Memuat data...</td></tr>
                ) : produkFiltered.length === 0 ? (
                  <tr><td colSpan={6} style={{ padding: "40px", textAlign: "center", color: MUTED, fontSize: "13px" }}>Tidak ada produk</td></tr>
                ) : produkFiltered.map((p, i) => (
                  <tr key={p.id} style={{ borderBottom: i < produkFiltered.length - 1 ? `1px solid ${BORDER}` : "none", backgroundColor: i % 2 === 0 ? BG : BG_SURFACE }}>
                    <td style={{ padding: "12px 16px", fontFamily: "monospace", fontSize: "11px", color: MUTED }}>{p.kode}</td>
                    <td style={{ padding: "12px 16px", fontWeight: 600, color: TEXT }}>{p.nama}</td>
                    <td style={{ padding: "12px 16px", color: TEXT }}>Rp {p.harga_umum.toLocaleString("id-ID")}</td>
                    <td style={{ padding: "12px 16px", fontWeight: 700, color: GREEN }}>Rp {p.harga_bengkel.toLocaleString("id-ID")}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ fontWeight: 700, color: p.stok <= p.stok_minimum ? "#dc2626" : TEXT }}>
                        {p.stok} {p.satuan}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={() => openEdit(p)}
                          style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: GREEN_LIGHT, color: GREEN, border: "none", cursor: "pointer" }}
                        >
                          <Edit2 style={{ width: "13px", height: "13px" }} />
                        </button>
                        <button
                          onClick={() => handleHapus(p.id)}
                          style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#fef2f2", color: "#dc2626", border: "none", cursor: "pointer" }}
                        >
                          <Trash2 style={{ width: "13px", height: "13px" }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Modal Tambah/Edit ── */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", backgroundColor: "rgba(0,0,0,0.4)" }}>
          <div style={{ width: "100%", maxWidth: "460px", backgroundColor: BG, borderRadius: "20px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", border: `1px solid ${BORDER}` }}>

            {/* Modal Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: `1px solid ${BORDER}` }}>
              <h2 style={{ fontSize: "15px", fontWeight: 800, color: TEXT, margin: 0 }}>
                {editId ? "Edit Produk" : "Tambah Produk"}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}>
                <X style={{ width: "18px", height: "18px" }} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>

              {/* Kategori */}
              <div>
                <label style={{ fontSize: "11px", fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "6px" }}>Kategori</label>
                <select
                  value={form.kategori_id}
                  onChange={(e) => setForm({ ...form, kategori_id: e.target.value })}
                  style={{ width: "100%", padding: "9px 12px", fontSize: "13px", borderRadius: "10px", border: `1px solid ${BORDER}`, backgroundColor: BG_SURFACE, color: TEXT, outline: "none" }}
                >
                  <option value="">Pilih kategori</option>
                  {kategoriList.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
                </select>
              </div>

              {/* Nama & Kode */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {[
                  { label: "Nama Produk", key: "nama", placeholder: "Nama produk", type: "text" },
                  { label: "Kode", key: "kode", placeholder: "OLI-001", type: "text" },
                ].map(({ label, key, placeholder, type }) => (
                  <div key={key}>
                    <label style={{ fontSize: "11px", fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "6px" }}>{label}</label>
                    <input
                      type={type} placeholder={placeholder}
                      value={(form as any)[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      style={{ width: "100%", padding: "9px 12px", fontSize: "13px", borderRadius: "10px", border: `1px solid ${BORDER}`, backgroundColor: BG_SURFACE, color: TEXT, outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                ))}
              </div>

              {/* Harga */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {[
                  { label: "Harga Umum", key: "harga_umum" },
                  { label: "Harga Bengkel", key: "harga_bengkel" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label style={{ fontSize: "11px", fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "6px" }}>{label}</label>
                    <input
                      type="number"
                      value={(form as any)[key]}
                      onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
                      style={{ width: "100%", padding: "9px 12px", fontSize: "13px", borderRadius: "10px", border: `1px solid ${BORDER}`, backgroundColor: BG_SURFACE, color: TEXT, outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                ))}
              </div>

              {/* Stok & Satuan */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                {[
                  { label: "Stok", key: "stok" },
                  { label: "Min. Stok", key: "stok_minimum" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label style={{ fontSize: "11px", fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "6px" }}>{label}</label>
                    <input
                      type="number"
                      value={(form as any)[key]}
                      onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
                      style={{ width: "100%", padding: "9px 12px", fontSize: "13px", borderRadius: "10px", border: `1px solid ${BORDER}`, backgroundColor: BG_SURFACE, color: TEXT, outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize: "11px", fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "6px" }}>Satuan</label>
                  <select
                    value={form.satuan}
                    onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                    style={{ width: "100%", padding: "9px 12px", fontSize: "13px", borderRadius: "10px", border: `1px solid ${BORDER}`, backgroundColor: BG_SURFACE, color: TEXT, outline: "none" }}
                  >
                    {["pcs", "liter", "botol", "set", "pasang", "lembar", "kg"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ display: "flex", gap: "10px", padding: "16px 24px", borderTop: `1px solid ${BORDER}` }}>
              <button
                onClick={() => setShowModal(false)}
                style={{ flex: 1, padding: "10px", borderRadius: "10px", fontSize: "13px", fontWeight: 700, border: `1px solid ${BORDER}`, backgroundColor: BG_SURFACE, color: TEXT, cursor: "pointer" }}
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{ flex: 1, padding: "10px", borderRadius: "10px", fontSize: "13px", fontWeight: 700, border: "none", backgroundColor: GREEN, color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
              >
                <Save style={{ width: "14px", height: "14px" }} />
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}