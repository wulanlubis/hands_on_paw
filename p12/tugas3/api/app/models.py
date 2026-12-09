from datetime import date

from sqlalchemy import CheckConstraint, Date, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Kategori(Base):
    __tablename__ = "kategori"
    __table_args__ = (
        CheckConstraint("kalori_per_menit > 0", name="ck_kategori_kalori_positif"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(30), unique=True)
    kalori_per_menit: Mapped[float] = mapped_column(Numeric(4, 1))

    items: Mapped[list["Item"]] = relationship(back_populates="kategori")


class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("char_length(btrim(judul)) >= 3", name="ck_item_judul_min3"),
        CheckConstraint("durasi > 0", name="ck_item_durasi_positif"),
        CheckConstraint("kalori >= 0", name="ck_item_kalori_nonnegatif"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(100))
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), index=True
    )
    tanggal: Mapped[date] = mapped_column(Date)
    durasi: Mapped[int]
    kalori: Mapped[int]

    kategori: Mapped[Kategori] = relationship(back_populates="items")
