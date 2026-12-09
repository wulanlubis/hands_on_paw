import os
from datetime import date

from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from .database import get_db
from .models import Item, Kategori

app = FastAPI(title="API Jurnal Latihan Olahraga")

origins = os.environ.get(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


class KategoriOut(BaseModel):
    id: int
    nama: str
    kalori_per_menit: float
    model_config = {"from_attributes": True}


class ItemIn(BaseModel):
    judul: str = Field(min_length=3, max_length=100)
    kategori: str  # nama kategori, mis. "Kardio"
    tanggal: date
    durasi: int = Field(gt=0, le=1440)


class ItemOut(BaseModel):
    id: int
    judul: str
    kategori: str
    tanggal: date
    durasi: int
    kalori: int


def ke_out(item: Item) -> ItemOut:
    return ItemOut(
        id=item.id,
        judul=item.judul,
        kategori=item.kategori.nama,
        tanggal=item.tanggal,
        durasi=item.durasi,
        kalori=item.kalori,
    )


def cari_kategori(db: Session, nama: str) -> Kategori:
    k = db.scalar(select(Kategori).where(Kategori.nama == nama))
    if k is None:
        raise HTTPException(422, f"Kategori '{nama}' tidak ada")
    return k


def hitung_kalori(durasi: int, k: Kategori) -> int:
    return round(durasi * float(k.kalori_per_menit))


def ambil_item(db: Session, item_id: int) -> Item:
    item = db.scalar(
        select(Item).options(joinedload(Item.kategori)).where(Item.id == item_id)
    )
    if item is None:
        raise HTTPException(404, "Item tidak ditemukan")
    return item


@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: Session = Depends(get_db)):
    return db.scalars(select(Kategori).order_by(Kategori.id)).all()


@app.get("/item", response_model=list[ItemOut])
def daftar_item(db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Item).options(joinedload(Item.kategori)).order_by(Item.tanggal, Item.id)
    ).all()
    return [ke_out(i) for i in rows]


@app.get("/item/{item_id}", response_model=ItemOut)
def detail_item(item_id: int, db: Session = Depends(get_db)):
    return ke_out(ambil_item(db, item_id))


@app.post("/item", response_model=ItemOut, status_code=201)
def tambah_item(data: ItemIn, db: Session = Depends(get_db)):
    k = cari_kategori(db, data.kategori)
    item = Item(
        judul=data.judul.strip(),
        kategori_id=k.id,
        tanggal=data.tanggal,
        durasi=data.durasi,
        kalori=hitung_kalori(data.durasi, k),
    )
    db.add(item)
    db.commit()
    return ke_out(ambil_item(db, item.id))


@app.put("/item/{item_id}", response_model=ItemOut)
def ubah_item(item_id: int, data: ItemIn, db: Session = Depends(get_db)):
    item = ambil_item(db, item_id)
    k = cari_kategori(db, data.kategori)
    item.judul = data.judul.strip()
    item.kategori_id = k.id
    item.tanggal = data.tanggal
    item.durasi = data.durasi
    item.kalori = hitung_kalori(data.durasi, k)
    db.commit()
    return ke_out(ambil_item(db, item_id))


@app.delete("/item/{item_id}", status_code=204)
def hapus_item(item_id: int, db: Session = Depends(get_db)):
    item = ambil_item(db, item_id)
    db.delete(item)
    db.commit()
    return Response(status_code=204)
