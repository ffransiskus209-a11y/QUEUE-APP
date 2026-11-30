export default function QueueDisplay({ dipanggil, menunggu }) {
    return (
        <>
            <section id="antrean-saat-ini" aria-labelledby="judul-dipanggil">
                <h2 id="judul-dipanggil">Sedang Dipanggil</h2>
                {/* Dua keadaan, dipilih dengan ternary. Keadaan kosong bukan
pengecualian yang ditambahkan belakangan — ia salah satu dari dua
tampilan yang sama sahnya. */}
                {dipanggil ? (
                    <>
                        <p className="nomor-antrean">{dipanggil.queueNumber}</p>
                        <p>Dipanggil pada pukul {formatJam(dipanggil.calledAt)}.</p>
                    </>
                ) : (
                    <>
                        <p className="nomor-antrean">—</p>
                        <p>Belum ada antrean yang dipanggil.</p>
                    </>
                )}
            </section>
            <section aria-labelledby="judul-menunggu">
                <h2 id="judul-menunggu">Menunggu</h2>
                {menunggu.length === 0 ? (
                    <p>Belum ada antrean yang menunggu.</p>
                ) : (
                    <>
                        <p>{menunggu.length} antrean masih menunggu.</p>
                        {/* key memakai id antrean karena unik dan tidak berpindah.
Indeks array tidak memenuhi keduanya: menghapus satu antrean
menggeser indeks seluruh sisanya. */}
                        <ul className="daftar-nomor">
                            {menunggu.map((antrean) => (
                                <li key={antrean.id}>{antrean.queueNumber}</li>
                            ))}
                        </ul>
                    </>
                )}
            </section>
        </>
    );
}

export function QueueForm({ onAmbil }) {
        function tanganiSubmit(event) {
            /* Sama seperti Minggu 05: tanpa ini peramban mengirim form dan memuat
            ulang halaman. Yang berubah hanya tempatnya — dulu dipasang dengan
            addEventListener, sekarang dioper sebagai prop onSubmit. */
            event.preventDefault();
            onAmbil();
        }
        return (
            <section aria-labelledby="judul-ambil">
                <h2 id="judul-ambil">Ambil Nomor</h2>
                <form id="form-ambil" onSubmit={tanganiSubmit}>
                    <fieldset>
                        <legend>Konfirmasi pengambilan antrean</legend>
                        <p>Nomor antrean akan dibuatkan untuk Anda. Anda tidak perlu mengisi data apa pun.</p>
                        <button type="submit">Ambil Nomor Antrean</button>
                    </fieldset>
                </form>
            </section>
        );
    }