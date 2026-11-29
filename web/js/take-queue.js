import { takeQueue, myQueue, currentCalled, waitingQueues } from "./queue.js";
const el = (id) => document.getElementById(id);

function tampilkanRingkasan() {
  const dipanggil = currentCalled();
  const menunggu = waitingQueues().length;
  el("ringkas-antrean").textContent = dipanggil
    ? `Antrean saat ini sudah sampai ${dipanggil.queueNumber}, dengan ${menunggu} antrean menunggu.`
    : "Belum ada antrean yang sedang dipanggil.";
}

function tampilkanNomorSaya() {
  const antrean = myQueue();
  const nomor = el("nomor-saya");
  nomor.textContent = antrean
    ? `Nomor antrean Anda: ${antrean.queueNumber}`
    : "Anda belum mengambil antrean.";
}

el("form-ambil").addEventListener("submit", (event) => {
  /* Tanpa ini, peramban mengirim form dan memuat ulang halaman — seluruh
    hasil kerja JavaScript hilang sebelum sempat terlihat. */
  event.preventDefault();
  const hasil = takeQueue();
  if (!hasil.ok) return;
  tampilkanNomorSaya();
  tampilkanRingkasan();
});

// Tampilkan status awal saat halaman dimuat.
tampilkanRingkasan();
tampilkanNomorSaya();
