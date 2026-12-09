from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

KODE = "IF25-30002"

with Session(engine) as db:
    if db.scalar(select(Matkul).where(Matkul.kode == KODE)) is None:
        db.add(Matkul(kode=KODE, nama="Keamanan Informasi", sks=3))
        # db.commit()
        print("Mata kuliah ditambahkan")
    else:
        print("Mata kuliah sudah ada di database")

    hasil = db.scalars(
        select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    ).all()
    for m in hasil:
        print(m.kode, m.nama, m.sks)