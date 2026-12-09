"""Isi data awal (4 kategori + 12 latihan dari koleksi.json UTS).
Aman dijalankan berulang: hanya mengisi kalau tabel masih kosong."""
import json
from datetime import datetime
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Item, Kategori

KALORI_PER_MENIT = {"Kardio": 7, "Permainan": 6.5, "Kekuatan": 5, "Kelenturan": 3.5}

with Session(engine) as db:
    if db.scalar(select(Kategori.id).limit(1)) is not None:
        print("Data sudah ada, seed dilewati.")
        raise SystemExit

    kategori = {n: Kategori(nama=n, kalori_per_menit=v) for n, v in KALORI_PER_MENIT.items()}
    db.add_all(kategori.values())

    data = json.loads(Path(__file__).with_name("koleksi.json").read_text(encoding="utf-8"))
    for d in data:
        db.add(
            Item(
                judul=d["judul"],
                kategori=kategori[d["kategori"]],
                tanggal=datetime.strptime(d["tanggal"], "%d-%m-%Y").date(),
                durasi=d["durasi"],
                kalori=d["kalori"],
            )
        )
    db.commit()
    print(f"Seed selesai: {len(kategori)} kategori, {len(data)} latihan.")
