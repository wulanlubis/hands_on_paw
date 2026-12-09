-- Soal 2: tambah diri sendiri ke tabel mahasiswa
INSERT INTO mahasiswa (nim, nama) VALUES ('124140066', 'Wulandari Lubis');

-- Soal 2: ambil 3 mata kuliah semester 3
INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m, matkul k
WHERE m.nim = '124140066'
  AND k.kode IN ('IF25-22014', 'IF25-21012', 'IF25-21020');

  -- Soal 3: KRS lengkap semester 3 (JOIN tiga tabel)
SELECT m.nama AS mahasiswa, k.nama AS matkul, k.sks
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
WHERE r.semester = 3
ORDER BY m.nama, k.nama;

-- Soal 4: total SKS per mahasiswa yang di atas 6
SELECT m.nama, SUM(k.sks) AS total_sks
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
GROUP BY m.id, m.nama
HAVING SUM(k.sks) > 6;