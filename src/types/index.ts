export type TipePelanggan = "umum" | "bengkel";

export type MetodeBayar = "tunai" | "transfer" | "qris";

export interface Kategori {
  id: string;
  nama: string;
  deskripsi?: string;
  created_at: string;
}

export interface Produk {
  id: string;
  kategori_id: string;
  kategori?: Kategori;
  nama: string;
  kode: string;
  satuan: string;
  harga_umum: number;
  harga_bengkel: number;
  stok: number;
  stok_minimum: number;
  created_at: string;
}

export interface Pelanggan {
  id: string;
  nama: string;
  tipe: TipePelanggan;
  telepon?: string;
  alamat?: string;
  nama_bengkel?: string;
  created_at: string;
}

export interface ItemKeranjang {
  produk: Produk;
  jumlah: number;
  harga_satuan: number;
  subtotal: number;
}

export interface Transaksi {
  id: string;
  nomor_transaksi: string;
  pelanggan_id?: string;
  pelanggan?: Pelanggan;
  tipe_pelanggan: TipePelanggan;
  metode_bayar: MetodeBayar;
  total: number;
  bayar: number;
  kembalian: number;
  created_at: string;
}

export interface DetailTransaksi {
  id: string;
  transaksi_id: string;
  produk_id: string;
  produk?: Produk;
  jumlah: number;
  harga_satuan: number;
  subtotal: number;
}