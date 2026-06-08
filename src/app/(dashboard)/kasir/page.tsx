"use client";

import { useState, useEffect } from "react";
import { Search, Users, Store, ShoppingCart, Trash2, CreditCard } from "lucide-react";
import { useKasirStore } from "@/store/kasirStore";
import { supabase } from "@/lib/supabase";
import { Produk, Kategori } from "@/types";
import ProdukCard from "@/components/kasir/ProdukCard";
import KeranjangItem from "@/components/kasir/KeranjangItem";

const GREEN = "#1a7a3c";
const GREEN_LIGHT = "#e8f5ee";
const GREEN_BORDER = "#d1e8d1";
const BORDER = "#f0f0f5";
const BG = "#ffffff";
const BG_SURFACE = "#f8fafc";
const TEXT = "#1a1a2e";
const MUTED = "#9aa5b4";

export default function KasirPage() {
  const [produkList, setProdukList] = useState<Produk[]>([]);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [kategoriAktif, setKategoriAktif] = useState<string>("semua");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const {
    keranjang, tipePelanggan, metodeBayar, jumlahBayar,
    setTipePelanggan, setMetodeBayar, setJumlahBayar,
    tambahProduk, kurangiProduk, hapusProduk, resetKeranjang,
    totalHarga, totalItem, kembalian,
  } = useKasirStore();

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

  const produkFiltered = produkList.filter((p) => {
    const matchKategori = kategoriAktif === "semua" || p.kategori_id === kategoriAktif;
    const matchSearch = p.nama.toLowerCase().includes(search.toLowerCase()) ||
      p.kode.toLowerCase().includes(search.toLowerCase());
    return matchKategori && matchSearch;
  });

  const handleBayar = async () => {
    if (keranjang.length === 0) return;
    const nomor = `TRX-${Date.now()}`;
    const { data: trx, error } = await supabase.from("transaksi").insert({
      nomor_transaksi: nomor,
      tipe_pelanggan: tipePelanggan,
      metode_bayar: metodeBayar,
      total: totalHarga(),
      bayar: metodeBayar === "tunai" ? jumlahBayar : totalHarga(),
      kembalian: metodeBayar === "tunai" ? kembalian() : 0,
    }).select().single();

    if (error || !trx) return;

    await supabase.from("detail_transaksi").insert(
      keranjang.map((item) => ({
        transaksi_id: trx.id,
        produk_id: item.produk.id,
        nama_produk: item.produk.nama,
        jumlah: item.jumlah,
        harga_satuan: item.harga_satuan,
        subtotal: item.subtotal,
      }))
    );

    for (const item of keranjang) {
      await supabase.from("produk").update({
        stok: item.produk.stok - item.jumlah,
      }).eq("id", item.produk.id);
    }

    resetKeranjang();
    fetchData();
    alert(`Transaksi ${nomor} berhasil!`);
  };

  return (
    <div style={{ display: "flex", height: "calc(100vh - 180px)", gap: "20px" }}>

      {/* ── KIRI: Produk ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>

        {/* Search + Tipe */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
          <div style={{ flex: 1, position: "relative" }}>
            <Search style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "16px", height: "16px", color: MUTED }} />
            <input
              type="text"
              placeholder="Cari produk atau kode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%", paddingLeft: "38px", paddingRight: "14px",
                paddingTop: "9px", paddingBottom: "9px",
                fontSize: "13px", borderRadius: "10px",
                border: `1px solid ${BORDER}`,
                backgroundColor: BG, color: TEXT,
                outline: "none", boxSizing: "border-box",
              }}
            />
          </div>

          {/* Toggle Umum/Bengkel */}
          <div style={{ display: "flex", borderRadius: "10px", padding: "4px", gap: "4px", backgroundColor: BG_SURFACE, border: `1px solid ${BORDER}` }}>
            {(["umum", "bengkel"] as const).map((tipe) => (
              <button
                key={tipe}
                onClick={() => setTipePelanggan(tipe)}
                style={{
                  display: "flex", alignItems: "center", gap: "5px",
                  padding: "6px 14px", borderRadius: "8px",
                  fontSize: "12px", fontWeight: 700,
                  border: "none", cursor: "pointer",
                  textTransform: "capitalize",
                  backgroundColor: tipePelanggan === tipe ? GREEN : "transparent",
                  color: tipePelanggan === tipe ? "#fff" : MUTED,
                  transition: "all 0.15s",
                }}
              >
                {tipe === "umum" ? <Store style={{ width: "13px", height: "13px" }} /> : <Users style={{ width: "13px", height: "13px" }} />}
                {tipe.charAt(0).toUpperCase() + tipe.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Kategori */}
        <div style={{ display: "flex", gap: "8px", overflowX: "auto", marginBottom: "12px", paddingBottom: "4px" }}>
          {["semua", ...kategoriList.map((k) => k.id)].map((id) => {
            const nama = id === "semua" ? "Semua" : kategoriList.find((k) => k.id === id)?.nama || "";
            const active = kategoriAktif === id;
            return (
              <button
                key={id}
                onClick={() => setKategoriAktif(id)}
                style={{
                  flexShrink: 0, padding: "6px 14px", borderRadius: "8px",
                  fontSize: "12px", fontWeight: 600,
                  border: `1px solid ${active ? GREEN : BORDER}`,
                  backgroundColor: active ? GREEN : BG,
                  color: active ? "#fff" : MUTED,
                  cursor: "pointer", transition: "all 0.15s",
                  whiteSpace: "nowrap",
                }}
              >
                {nama}
              </button>
            );
          })}
        </div>

        {/* Grid Produk */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {loading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "160px" }}>
              <p style={{ fontSize: "13px", color: MUTED }}>Memuat produk...</p>
            </div>
          ) : produkFiltered.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "160px" }}>
              <p style={{ fontSize: "13px", color: MUTED }}>Produk tidak ditemukan</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "10px" }}>
              {produkFiltered.map((produk) => (
                <ProdukCard
                  key={produk.id}
                  produk={produk}
                  onTambah={tambahProduk}
                  tipePelanggan={tipePelanggan}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── KANAN: Keranjang ── */}
      <div style={{
        width: "300px", flexShrink: 0, display: "flex", flexDirection: "column",
        backgroundColor: BG, border: `1px solid ${BORDER}`,
        borderRadius: "16px", overflow: "hidden",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: `1px solid ${BORDER}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <ShoppingCart style={{ width: "16px", height: "16px", color: GREEN }} />
            <span style={{ fontSize: "13px", fontWeight: 700, color: TEXT }}>Keranjang</span>
            {totalItem() > 0 && (
              <span style={{ fontSize: "11px", fontWeight: 800, padding: "2px 7px", borderRadius: "999px", backgroundColor: GREEN, color: "#fff" }}>
                {totalItem()}
              </span>
            )}
          </div>
          {keranjang.length > 0 && (
            <button onClick={resetKeranjang} style={{ background: "none", border: "none", cursor: "pointer", color: "#e53e3e" }}>
              <Trash2 style={{ width: "15px", height: "15px" }} />
            </button>
          )}
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: "auto", padding: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
          {keranjang.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "8px", padding: "40px 0" }}>
              <ShoppingCart style={{ width: "36px", height: "36px", color: BORDER }} />
              <p style={{ fontSize: "12px", color: MUTED, textAlign: "center" }}>Belum ada produk dipilih</p>
            </div>
          ) : keranjang.map((item) => (
            <KeranjangItem
              key={item.produk.id}
              item={item}
              onTambah={() => tambahProduk(item.produk)}
              onKurangi={() => kurangiProduk(item.produk.id)}
              onHapus={() => hapusProduk(item.produk.id)}
            />
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding: "12px 14px", borderTop: `1px solid ${BORDER}`, display: "flex", flexDirection: "column", gap: "10px" }}>

          {/* Total */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "13px", fontWeight: 500, color: MUTED }}>Total</span>
            <span style={{ fontSize: "16px", fontWeight: 800, color: GREEN }}>
              Rp {totalHarga().toLocaleString("id-ID")}
            </span>
          </div>

          {/* Metode Bayar */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "6px" }}>
            {(["tunai", "transfer", "qris"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMetodeBayar(m)}
                style={{
                  padding: "7px 0", borderRadius: "8px",
                  fontSize: "11px", fontWeight: 700,
                  textTransform: "capitalize", border: `1px solid ${metodeBayar === m ? GREEN : BORDER}`,
                  backgroundColor: metodeBayar === m ? GREEN : BG_SURFACE,
                  color: metodeBayar === m ? "#fff" : MUTED,
                  cursor: "pointer", transition: "all 0.15s",
                }}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Input Bayar Tunai */}
          {metodeBayar === "tunai" && (
            <div>
              <input
                type="number"
                placeholder="Jumlah bayar"
                value={jumlahBayar || ""}
                onChange={(e) => setJumlahBayar(Number(e.target.value))}
                style={{
                  width: "100%", padding: "8px 12px",
                  fontSize: "13px", borderRadius: "8px",
                  border: `1px solid ${BORDER}`,
                  backgroundColor: BG_SURFACE, color: TEXT,
                  outline: "none", boxSizing: "border-box",
                }}
              />
              {jumlahBayar > 0 && (
                <p style={{ fontSize: "11px", color: MUTED, marginTop: "4px" }}>
                  Kembalian: <span style={{ fontWeight: 700, color: GREEN }}>Rp {kembalian().toLocaleString("id-ID")}</span>
                </p>
              )}
            </div>
          )}

          {/* Tombol Bayar */}
          <button
            onClick={handleBayar}
            disabled={keranjang.length === 0}
            style={{
              width: "100%", padding: "12px 0",
              borderRadius: "10px", fontSize: "13px", fontWeight: 700,
              color: "#fff", border: "none", cursor: keranjang.length === 0 ? "not-allowed" : "pointer",
              backgroundColor: keranjang.length === 0 ? BORDER : GREEN,
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              transition: "all 0.15s",
            }}
          >
            <CreditCard style={{ width: "15px", height: "15px" }} />
            Proses Pembayaran
          </button>
        </div>
      </div>
    </div>
  );
}