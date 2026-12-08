function wajib(nama) {
  const nilai = process.env[nama];
  if (!nilai) {
    throw new Error(
      `Environment variable ${nama} belum diisi. Salin .env.example menjadi .env, ` +
        'lalu jalankan ulang. Lihat README bagian "Menjalankan Proyek".',
    );
  }
  return nilai;
}

function angka(nilai, bawaan) {
  const n = Number.parseInt(nilai, 10);
  return Number.isNaN(n) ? bawaan : n;
}

export const config = Object.freeze({
  environment: process.env.NODE_ENV || "development",
  port: angka(process.env.PORT, 3000),
  database: Object.freeze({
    host: process.env.DB_HOST || "localhost",
    port: angka(process.env.DB_PORT, 3306),
    database: wajib("DB_NAME"),
    user: wajib("DB_USER"),
    password: wajib("DB_PASSWORD"),
  }),
});
