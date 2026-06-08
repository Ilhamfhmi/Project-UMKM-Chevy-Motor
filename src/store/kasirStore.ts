import { create } from "zustand";
import { ItemKeranjang, Produk, TipePelanggan, MetodeBayar } from "@/types";

interface KasirStore {
  keranjang: ItemKeranjang[];
  tipePelanggan: TipePelanggan;
  pelangganId: string | null;
  metodeBayar: MetodeBayar;
  jumlahBayar: number;

  setTipePelanggan: (tipe: TipePelanggan) => void;
  setPelangganId: (id: string | null) => void;
  setMetodeBayar: (metode: MetodeBayar) => void;
  setJumlahBayar: (jumlah: number) => void;
  tambahProduk: (produk: Produk) => void;
  kurangiProduk: (produkId: string) => void;
  hapusProduk: (produkId: string) => void;
  resetKeranjang: () => void;

  totalHarga: () => number;
  totalItem: () => number;
  kembalian: () => number;
}

export const useKasirStore = create<KasirStore>((set, get) => ({
  keranjang: [],
  tipePelanggan: "umum",
  pelangganId: null,
  metodeBayar: "tunai",
  jumlahBayar: 0,

  setTipePelanggan: (tipe) => {
    const { keranjang } = get();
    const updatedKeranjang = keranjang.map((item) => {
      const harga =
        tipe === "bengkel"
          ? item.produk.harga_bengkel
          : item.produk.harga_umum;
      return {
        ...item,
        harga_satuan: harga,
        subtotal: harga * item.jumlah,
      };
    });
    set({ tipePelanggan: tipe, keranjang: updatedKeranjang });
  },

  setPelangganId: (id) => set({ pelangganId: id }),
  setMetodeBayar: (metode) => set({ metodeBayar: metode }),
  setJumlahBayar: (jumlah) => set({ jumlahBayar: jumlah }),

  tambahProduk: (produk) => {
    const { keranjang, tipePelanggan } = get();
    const existing = keranjang.find((i) => i.produk.id === produk.id);
    const harga =
      tipePelanggan === "bengkel" ? produk.harga_bengkel : produk.harga_umum;

    if (existing) {
      set({
        keranjang: keranjang.map((i) =>
          i.produk.id === produk.id
            ? { ...i, jumlah: i.jumlah + 1, subtotal: harga * (i.jumlah + 1) }
            : i
        ),
      });
    } else {
      set({
        keranjang: [
          ...keranjang,
          { produk, jumlah: 1, harga_satuan: harga, subtotal: harga },
        ],
      });
    }
  },

  kurangiProduk: (produkId) => {
    const { keranjang } = get();
    set({
      keranjang: keranjang
        .map((i) =>
          i.produk.id === produkId
            ? { ...i, jumlah: i.jumlah - 1, subtotal: i.harga_satuan * (i.jumlah - 1) }
            : i
        )
        .filter((i) => i.jumlah > 0),
    });
  },

  hapusProduk: (produkId) => {
    set({ keranjang: get().keranjang.filter((i) => i.produk.id !== produkId) });
  },

  resetKeranjang: () =>
    set({ keranjang: [], jumlahBayar: 0, pelangganId: null }),

  totalHarga: () =>
    get().keranjang.reduce((acc, i) => acc + i.subtotal, 0),

  totalItem: () =>
    get().keranjang.reduce((acc, i) => acc + i.jumlah, 0),

  kembalian: () =>
    Math.max(0, get().jumlahBayar - get().totalHarga()),
}));