from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
import models
import database

app = FastAPI()

# 1. Ambil Semua Antrean Alat
@app.get("/api/v1/lab-queue")
def get_queue(db: Session = Depends(database.get_db)):
    uuts = db.query(models.UUT).all()
    return {"queue": uuts}

# 2. Tambah / Registrasi Alat Baru (Admin)
@app.post("/api/v1/register-uut")
def register_uut(payload: dict, db: Session = Depends(database.get_db)):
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

# 3. Input Data Pengukuran Kalibrasi (Teknisi)
@app.post("/api/v1/calibrate/anemometer")
def calibrate_anemometer(payload: dict, db: Session = Depends(database.get_db)):
    uut_id = payload.get("uut_id")
    uut = db.query(models.UUT).filter(models.UUT.uut_id == uut_id).first()
    
    if not uut:
        raise HTTPException(status_code=404, detail="Alat tidak ditemukan")
        
    # Ubah status alat menjadi CALIBRATED
    uut.status = "CALIBRATED"
    db.commit()
    db.refresh(uut)
    return {"message": "Data kalibrasi berhasil disimpan", "data": uut}

# 4. Pengesahan Sertifikat Kalibrasi (Manajer Teknis)
@app.post("/api/v1/approve-certificate/{uut_id}")
def approve_certificate(uut_id: str, db: Session = Depends(database.get_db)):
    uut = db.query(models.UUT).filter(models.UUT.uut_id == uut_id).first()
    
    if not uut:
        raise HTTPException(status_code=404, detail="Alat tidak ditemukan")
        
    # Ubah status alat menjadi APPROVED
    uut.status = "APPROVED"
    db.commit()
    db.refresh(uut)
    return {"message": "Sertifikat resmi disahkan", "data": uut}
