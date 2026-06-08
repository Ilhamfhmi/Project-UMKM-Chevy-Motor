"use client";

import { ItemKeranjang } from "@/types";
import { Plus, Minus, Trash2 } from "lucide-react";

interface Props {
  item: ItemKeranjang;
  onTambah: () => void;
  onKurangi: () => void;
  onHapus: () => void;
}

export default function KeranjangItem({ item, onTambah, onKurangi, onHapus }: Props) {
  return (
    <div
      className="flex items-center gap-2 p-2 rounded-lg border"
      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-surface)" }}
    >
      {/* Info produk */}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>
          {item.produk.nama}
        </p>
        <p className="text-xs" style={{ color: "var(--muted)" }}>
          Rp {item.harga_satuan.toLocaleString("id-ID")}
        </p>
      </div>

      {/* Qty control */}
      <div className="flex items-center gap-1">
        <button
          onClick={onKurangi}
          className="w-6 h-6 rounded-md flex items-center justify-center transition-colors"
          style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="text-xs font-bold w-5 text-center" style={{ color: "var(--text-primary)" }}>
          {item.jumlah}
        </span>
        <button
          onClick={onTambah}
          className="w-6 h-6 rounded-md flex items-center justify-center transition-colors"
          style={{ backgroundColor: "var(--accent)", color: "white" }}
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      {/* Subtotal */}
      <div className="text-right min-w-[70px]">
        <p className="text-xs font-bold" style={{ color: "var(--accent)" }}>
          Rp {item.subtotal.toLocaleString("id-ID")}
        </p>
      </div>

      {/* Hapus */}
      <button
        onClick={onHapus}
        className="w-6 h-6 rounded-md flex items-center justify-center text-red-400 hover:text-red-600 transition-colors"
      >
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  );
}