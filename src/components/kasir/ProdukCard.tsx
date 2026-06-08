"use client";

import { Produk } from "@/types";
import { Package } from "lucide-react";

interface Props {
  produk: Produk;
  onTambah: (produk: Produk) => void;
  tipePelanggan: "umum" | "bengkel";
}

const GREEN = "#1a7a3c";
const GREEN_LIGHT = "#e8f5ee";
const BORDER = "#f0f0f5";
const TEXT = "#1a1a2e";
const MUTED = "#9aa5b4";

export default function ProdukCard({ produk, onTambah, tipePelanggan }: Props) {
  const harga = tipePelanggan === "bengkel" ? produk.harga_bengkel : produk.harga_umum;
  const stokHabis = produk.stok <= 0;
  const stokMenipis = produk.stok > 0 && produk.stok <= produk.stok_minimum;

  return (
    <button
      onClick={() => !stokHabis && onTambah(produk)}
      disabled={stokHabis}
      style={{
        width: "100%", textAlign: "left",
        backgroundColor: stokHabis ? "#f8fafc" : "#ffffff",
        border: `1px solid ${BORDER}`,
        borderRadius: "12px",
        padding: "14px",
        cursor: stokHabis ? "not-allowed" : "pointer",
        opacity: stokHabis ? 0.5 : 1,
        transition: "all 0.15s ease",
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
      }}
      onMouseEnter={(e) => {
        if (!stokHabis) {
          (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 12px rgba(26,122,60,0.15)";
          (e.currentTarget as HTMLButtonElement).style.borderColor = "#d1e8d1";
          (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
        }
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 1px 3px rgba(0,0,0,0.04)";
        (e.currentTarget as HTMLButtonElement).style.borderColor = BORDER;
        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
      }}
    >
      {/* Icon */}
      <div style={{
        width: "36px", height: "36px", borderRadius: "10px",
        backgroundColor: GREEN_LIGHT,
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: "10px",
      }}>
        <Package style={{ width: "18px", height: "18px", color: GREEN }} />
      </div>

      {/* Nama */}
      <p style={{
        fontSize: "12px", fontWeight: 700,
        color: TEXT, margin: "0 0 3px",
        lineHeight: 1.3,
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical" as const,
        overflow: "hidden",
      }}>
        {produk.nama}
      </p>

      {/* Kode */}
      <p style={{ fontSize: "10px", color: MUTED, margin: "0 0 8px", fontWeight: 500 }}>
        {produk.kode}
      </p>

      {/* Harga */}
      <p style={{ fontSize: "13px", fontWeight: 800, color: GREEN, margin: "0 0 6px" }}>
        Rp {harga.toLocaleString("id-ID")}
      </p>

      {/* Stok */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "10px", color: MUTED, fontWeight: 500 }}>
          Stok: {produk.stok} {produk.satuan}
        </span>
        {stokHabis && (
          <span style={{ fontSize: "9px", fontWeight: 800, color: "#e53e3e", textTransform: "uppercase" }}>
            Habis
          </span>
        )}
        {stokMenipis && (
          <span style={{ fontSize: "9px", fontWeight: 800, color: "#d97706", textTransform: "uppercase" }}>
            Menipis
          </span>
        )}
      </div>
    </button>
  );
}