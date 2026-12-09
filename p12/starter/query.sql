-- Soal 2: tambah diri sendiri ke tabel mahasiswa
INSERT INTO mahasiswa (nim, nama) VALUES ('124140066', 'Wulandari Lubis');

-- Soal 2: ambil 3 mata kuliah semester 3
INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m, matkul k
WHERE m.nim = '124140066'
  AND k.kode IN ('IF25-22014', 'IF25-21012', 'IF25-21020');