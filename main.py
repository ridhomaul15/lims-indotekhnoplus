from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import database, models

# Otomatis membuat tabel 'uuts' di Supabase Cloud saat server menyala
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="LIMS PT Indo Tekhnoplus API")

# Mengizinkan akses dari Frontend Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "API LIMS PT Indo Tekhnoplus Aktif"}

@app.get("/api/v1/lab-queue")
def get_queue(db: Session = Depends(database.get_db)):
    uuts = db.query(models.UUT).all()
    return {"queue": uuts}

@app.post("/api/v1/register-uut")
def register_uut(payload: dict, db: Session = Depends(database.get_db)):
    # Buat ID unik alat
    count = db.query(models.UUT).count() + 1
    new_id = f"UUT-2026-{count:03d}"
    
    new_uut = models.UUT(
        uut_id=new_id,
        customer_name=payload.get("customer_name"),
        equipment_name=payload.get("equipment_name"),
        manufacturer=payload.get("manufacturer"),
        serial_number=payload.get("serial_number"),
        assigned_procedure="STD-ANEMO-01",
        status="RECEIVED"
    )
    db.add(new_uut)
    db.commit()
    db.refresh(new_uut)
    return {"message": "Alat berhasil didaftarkan", "data": new_uut}