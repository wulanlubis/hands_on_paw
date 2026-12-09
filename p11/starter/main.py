from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

# CORS: nonaktif dulu untuk foto error "sebelum".
# Hapus tanda # di bawah ini (Ctrl+/) untuk mengaktifkan.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(MatkulIn):
    pass


def cari(kode: str):
    for i, m in enumerate(DATA):
        if m["kode"] == kode:
            return i
    return None


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


# TODO 1
@app.get("/matkul", response_model=list[MatkulOut])
def daftar(sks: int | None = None, batas: int = 11):  # 11 = 5 + 6 (ujung NIM)
    hasil = DATA if sks is None else [m for m in DATA if m["sks"] == sks]
    return hasil[:batas]


# TODO 2
@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail(kode: str):
    i = cari(kode)
    if i is None:
        raise HTTPException(404, "Mata kuliah tidak ditemukan")
    return DATA[i]


@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}!"}


# TODO 3
@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah(data: MatkulIn):
    if cari(data.kode) is not None:
        raise HTTPException(409, "Kode sudah ada")
    DATA.append(data.model_dump())
    return data


# TODO 4 - PUT 
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah(kode: str, data: MatkulIn):
    i = cari(kode)
    if i is None:
        raise HTTPException(404, "Mata kuliah tidak ditemukan")
    DATA[i] = data.model_dump()
    return DATA[i]


@app.delete("/matkul/{kode}", status_code=204)
def hapus(kode: str):
    i = cari(kode)
    if i is None:
        raise HTTPException(404, "Mata kuliah tidak ditemukan")
    DATA.pop(i)
    return Response(status_code=204)