from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .database import get_db
from .models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    id: int
    model_config = {"from_attributes": True}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar(db: Session = Depends(get_db)):
    return db.scalars(select(Matkul).order_by(Matkul.kode)).all()


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah(data: MatkulIn, db: Session = Depends(get_db)):
    if db.scalar(select(Matkul).where(Matkul.kode == data.kode)):
        raise HTTPException(409, "Kode sudah ada")
    m = Matkul(**data.model_dump())
    db.add(m)
    db.commit()
    db.refresh(m)
    return m