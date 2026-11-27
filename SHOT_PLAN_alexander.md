# SHOT PLAN — AlexanderShort (Gaugamela)

Sumber narasi: `SCRIPT_alexander_v5.md` (15 baris = 15 shot, 171 kata).
Rumus durasi: `kata / 2,8` detik → frame `round(detik × 30)`.
Frame 0-based; kolom **Frame** = `start–end` (end eksklusif).
Prop hanya dari daftar `KENNEY` di `src/videos/alexander/world.ts`.

Karakter yang tersedia di `cast.ts`/`toon.ts`: `OFFICER` (dipakai untuk Alexander dan Darius, beda outfit), `soldier`, `townsfolk`, `KID`, `PARENT`. Tidak ada model kuda → kavaleri digambar sebagai `soldier` berbaris cepat + `fxBurst`, bukan penunggang.

| # | Narasi | Kata | Detik | Frame | Gerak kamera | Prop Kenney | Karakter | Transisi |
|---|---|---|---|---|---|---|---|---|
| 1 | Dia kalah jumlah, tapi menghancurkan kekaisaran terbesar dunia. | 8 | 2,86 | 0–86 (86f) | Wide aerial rendah, push-in 0,3 %/f, DOF cInf 0 (tajam). Roll −4°. | `grass_large`, `grass`, `tree_cone`, `tree-high-round` (silhouette jauh) | — (tidak ada karakter, hanya lanskap) | Hard cut |
| 2 | Tiga ratus tiga puluh satu tahun sebelum Masehi, dua raja bertemu di dataran Gaugamela. | 14 | 5,00 | 86–236 (150f) | Glide smootherstep 34f dari kiri ke kanan, dorong pelan ke tengah dataran. DOF cInf 0. | `grass`, `plant_bush`, `plant_bushLarge`, `hedge` (garis horizon) | `soldier` × banyak (dua blok jauh, kiri & kanan) | Crossfade 12f (loncat waktu) |
| 3 | Alexander dari Makedonia membawa sekitar empat puluh tujuh ribu orang. | 10 | 3,57 | 236–343 (107f) | Track samping searah barisan, 22f glide, kamera 1,6 m. DOF cInf 7 (park). | `banner-red`, `cart`, `grass_large` | `OFFICER` (Alexander, depan), `soldier` × barisan | Hard cut |
| 4 | Darius Ketiga membawa pasukan Persia yang jauh lebih besar, walaupun jumlah pastinya masih diperdebatkan sampai hari ini. | 17 | 6,07 | 343–525 (182f) | Wide dari belakang pasukan Persia, crane naik 0,4 m selama 40f, lalu creep. DOF cInf 0. | `banner-green`, `stall-red`, `stall-green`, `lantern` (kemah) | `OFFICER` (Darius, outfit Persia), `soldier` × sangat banyak (baris berlapis) | Hard cut |
| 5 | Malam sebelumnya, Darius meratakan tanah itu dan menyebar paku besi di ladang, karena dia tahu Alexander akan datang. | 18 | 6,43 | 525–718 (193f) | Top-down miring 45°, glide lambat menyusur tanah 30f, creep 0,2 %/f. DOF cInf 14 (CU paku). | `grass`, `plant_bushDetailed`, `lantern` (obor kerja) | `townsfolk` × 3 (pekerja menanam paku), `soldier` × 1 (pengawas) | Crossfade 10f (siang → malam) |
| 6 | Tapi Alexander tidak menyerang lurus. | 5 | 1,79 | 718–772 (54f) | Close-up Alexander, kamera diam lalu punch-in 0,6 %/f. DOF cInf 15. | `banner-red` (di luar fokus, tepi frame) | `OFFICER` (Alexander) | Hard cut |
| 7 | Dia menggeser barisannya ke kanan. Terus ke kanan. Memancing pasukan Persia ikut bergeser mengikutinya. | 14 | 5,00 | 772–922 (150f) | Pan kanan mengikuti barisan, 2 glide 20f diselingi 1 cut kecil; roll +4,5°. DOF cInf 10. | `banner-red`, `grass_large`, `hedge` | `soldier` × barisan Makedonia (bergerak), `soldier` × baris Persia (bergeser di belakang) | Hard cut (di "Terus ke kanan") |
| 8 | Dan celah pun terbuka di garis pertahanan Persia. | 8 | 2,86 | 922–1008 (86f) | Push-in cepat ke celah, 18f, berhenti di creep 0,35 %/f. DOF cInf 12. | `banner-green` (kiri & kanan celah) | `soldier` × 2 baris Persia yang meregang | Hard cut + `fxBurst` kecil di mulut celah |
| 9 | Alexander memimpin kavaleri pengawalnya menembus celah itu, lurus menuju kereta Darius. | 11 | 3,93 | 1008–1126 (118f) | Tracking maju (dolly-in) menembus celah, 30f glide, kamera rendah 1,1 m. DOF cInf 13. | `cart` (kereta Darius, jadi anchor tujuan), `banner-red` | `OFFICER` (Alexander) + `soldier` × 4 pengawal, `soldier` × 2 Persia yang terdesak | Hard cut |
| 10 | Darius tidak menunggu. Dia berbalik dan melarikan diri dari medan perang. | 11 | 3,93 | 1126–1244 (118f) | Kamera tetap di kereta, Darius keluar frame kanan; flip-shake impact 7f lalu creep. DOF cInf 11. | `cart`, `banner-green` (jatuh miring), `grass_large` | `OFFICER` (Darius, punggung), `soldier` × 2 pengawal Persia ikut lari | Hard cut |
| 11 | Dengan satu manuver, kekaisaran Persia yang sudah berdiri lebih dari dua abad kehilangan segalanya dalam satu sore. | 17 | 6,07 | 1244–1426 (182f) | Crane naik dari 1,6 m ke 6 m selama 40f, memperlihatkan medan kosong. DOF cInf 0. | `banner-green` (tumbang), `cart` (ditinggal), `grass`, `plant_bush` | `soldier` × banyak (kabur, tersebar), `OFFICER` (Alexander, kecil di frame) | Crossfade 14f (sore → senja) |
| 12 | Alexander baru berusia dua puluh lima tahun. | 7 | 2,50 | 1426–1501 (75f) | Medium close-up, kamera diam + creep 0,25 %/f, roll +4°. DOF cInf 14 (fokus mata). | `lantern` (cahaya senja, tepi frame) | `OFFICER` (Alexander) | Hard cut |
| 13 | Tapi dia tidak pernah pulang. | 5 | 1,79 | 1501–1555 (54f) | Kamera mundur pelan (pull-back) 22f dari punggung Alexander menghadap horizon. DOF cInf 9. | `tree` (satu batang di horizon), `grass_large` | `OFFICER` (Alexander, punggung) | Crossfade 16f (waktu loncat 8 tahun) |
| 14 | Delapan tahun kemudian, di Babel, dia mati pada usia tiga puluh dua, dan kekaisarannya langsung terpecah oleh jenderal-jenderalnya sendiri. | 19 | 6,79 | 1555–1759 (204f) | Interior kamar: glide lambat 36f melewati ranjang ke meja, lalu creep. DOF cInf 6. | `stall-bench` (meja), `lantern` × 2, `stall-red` (kain dinding) | `OFFICER` (Alexander, terbaring), `soldier` × 3 (jenderal berdiri) | Hard cut |
| 15 | Dia menaklukkan dunia, lalu tidak sempat menikmatinya. | 7 | 2,50 | 1759–1834 (75f) | Pull-back lambat dari peta/medan ke wide, 30f, creep 0,15 %/f. DOF cInf 0. | `grass`, `plant_bushLarge`, `hedge`, `tree_cone` (horizon) | — (medan kosong; `soldier` × 2 sangat jauh, siluet) | Fade to black 15f di akhir |

## Catatan (bukan bagian dari story.ts)

- `Root.tsx` saat ini memakai durasi sementara **1830** (terverifikasi: `durationInFrames={1830}`). Hasil hitung kata = **1834**, selisih **4 frame**. Perlu diputuskan: bulatkan ke 1834, atau potong 4 frame dari shot terpanjang (shot 14, 204f → 200f).
- Tidak ada model kuda di `cast.ts`. Shot 9 (kavaleri) harus dibaca sebagai "pengawal bergerak cepat" — kalau butuh kuda, itu aset baru di luar lingkup template.
- Shot 5 (malam) dan shot 14 (interior) butuh preset cahaya yang belum ada di `lights.ts` (`day` / `golden` saja). Ini kerja `lights.ts`, bukan `story.ts`.
- Semua reaksi visual harus mendarat 0–3 frame sebelum katanya; `words.json` belum ada, jadi timing di tabel ini masih level shot, bukan level kata.

## Total

- Jumlah shot: 15
- Total kata: 171
- **Total frame: 1834**
- **Total detik: 61,13 s @30 fps**