from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import Patient, Doctor, Admin, RiskAssessment, Hospital, Resource, EmergencyAlert, Appointment
from app.schemas import PatientRegister, LoginRequest, TokenResponse, AssessmentSubmit, AssessmentResponse
from app.auth import hash_password, verify_password, create_token, get_current_user

router = APIRouter()

@router.get("/", tags=["General"])
def root():
    return {"message": "MediPriority API is running"}

@router.post("/auth/register", tags=["Auth"])
def register_patient(data: PatientRegister, db: Session = Depends(get_db)):
    existing = db.query(Patient).filter(Patient.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    patient = Patient(
        full_name=data.full_name,
        email=data.email,
        password_hash=hash_password(data.password),
        age=data.age,
        gender=data.gender,
        phone_number=data.phone_number
    )
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return {"message": "Patient registered successfully", "id": patient.patient_id}

@router.post("/auth/login", response_model=TokenResponse, tags=["Auth"])
def login(data: LoginRequest, db: Session = Depends(get_db)):
    role = data.role.lower()
    if role == "patient":
        user = db.query(Patient).filter(Patient.email == data.email).first()
        user_id = user.patient_id if user else None
        name = user.full_name if user else None
    elif role == "doctor":
        user = db.query(Doctor).filter(Doctor.email == data.email).first()
        user_id = user.doctor_id if user else None
        name = user.full_name if user else None
    elif role in ["admin", "super_admin"]:
        user = db.query(Admin).filter(Admin.email == data.email).first()
        user_id = user.admin_id if user else None
        name = user.full_name if user else None
    else:
        raise HTTPException(status_code=400, detail="Invalid role")
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token({"id": user_id, "email": data.email, "role": role})
    return {"access_token": token, "token_type": "bearer", "role": role, "name": name}

@router.post("/assessment/submit", tags=["Assessment"])
def submit_assessment(data: AssessmentSubmit, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "patient":
        raise HTTPException(status_code=403, detail="Only patients can submit assessments")
    assessment = RiskAssessment(
        patient_id=user["id"],
        symptoms=data.symptoms,
        heart_rate=data.heart_rate,
        blood_pressure=data.blood_pressure,
        spo2=data.spo2,
        temperature=data.temperature,
        respiratory_rate=data.respiratory_rate,
        existing_conditions=data.existing_conditions,
        risk_score=data.risk_score,
        risk_level=data.risk_level,
    )
    if data.risk_score > 85:
        db.add(assessment)
        db.commit()
        db.refresh(assessment)
        alert = EmergencyAlert(
            patient_id=user["id"],
            assessment_id=assessment.assessment_id,
            alert_message=f"Critical patient alert — Risk Score: {data.risk_score}, Symptoms: {', '.join(data.symptoms)}"
        )
        db.add(alert)
        db.commit()
        return {"message": "Assessment saved with EMERGENCY ALERT triggered", "id": assessment.assessment_id}
    db.add(assessment)
    db.commit()
    db.refresh(assessment)
    return {"message": "Assessment saved", "id": assessment.assessment_id}

# --- GET ALL ASSESSMENTS (admin/super_admin only — full network view) ---
@router.get("/assessment/all", response_model=List[AssessmentResponse], tags=["Assessment"])
def get_all_assessments(db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    if user["role"] == "admin":
        admin = db.query(Admin).filter(Admin.admin_id == user["id"]).first()
        doctor_ids = [d.doctor_id for d in db.query(Doctor).filter(Doctor.hospital_id == admin.hospital_id).all()]
        patient_ids = list(set(
            a.patient_id for a in db.query(Appointment).filter(Appointment.doctor_id.in_(doctor_ids)).all()
        ))
        assessments = db.query(RiskAssessment).filter(RiskAssessment.patient_id.in_(patient_ids)).order_by(RiskAssessment.risk_score.desc()).all()
    else:
        assessments = db.query(RiskAssessment).order_by(RiskAssessment.risk_score.desc()).all()

    results = []
    for a in assessments:
        patient = db.query(Patient).filter(Patient.patient_id == a.patient_id).first()
        results.append(AssessmentResponse(
            assessment_id=a.assessment_id,
            patient_id=a.patient_id,
            patient_name=patient.full_name if patient else "Unknown",
            patient_age=patient.age if patient else None,
            symptoms=a.symptoms or [],
            risk_score=a.risk_score,
            risk_level=a.risk_level,
            assessment_date=a.assessment_date,
        ))
    return results

# --- DOCTOR'S OWN PATIENT QUEUE (only patients who booked with this doctor) ---
@router.get("/assessment/doctor-queue", tags=["Assessment"])
def get_doctor_queue(db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Not authorized")

    patient_ids = list(set(
        a.patient_id for a in db.query(Appointment).filter(
            Appointment.doctor_id == user["id"],
            Appointment.appointment_status != "cancelled"
        ).all()
    ))

    if not patient_ids:
        return []

    assessments = db.query(RiskAssessment).filter(
        RiskAssessment.patient_id.in_(patient_ids)
    ).order_by(RiskAssessment.risk_score.desc()).all()

    results = []
    for a in assessments:
        patient = db.query(Patient).filter(Patient.patient_id == a.patient_id).first()
        results.append({
            "assessment_id": a.assessment_id,
            "patient_id": a.patient_id,
            "patient_name": patient.full_name if patient else "Unknown",
            "patient_age": patient.age if patient else None,
            "symptoms": a.symptoms or [],
            "risk_score": a.risk_score,
            "risk_level": a.risk_level,
            "assessment_date": a.assessment_date,
        })
    return results

@router.get("/assessment/mine", tags=["Assessment"])
def get_my_assessments(db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "patient":
        raise HTTPException(status_code=403, detail="Not authorized")
    assessments = db.query(RiskAssessment).filter(
        RiskAssessment.patient_id == user["id"]
    ).order_by(RiskAssessment.assessment_date.desc()).all()
    return [{"assessment_id": a.assessment_id, "risk_score": a.risk_score, "risk_level": a.risk_level, "symptoms": a.symptoms or [], "assessment_date": a.assessment_date} for a in assessments]

@router.get("/alerts/all", tags=["Alerts"])
def get_alerts(db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] not in ["doctor", "admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    alerts = db.query(EmergencyAlert).filter(EmergencyAlert.is_resolved == False).order_by(EmergencyAlert.created_at.desc()).all()
    results = []
    for a in alerts:
        patient = db.query(Patient).filter(Patient.patient_id == a.patient_id).first()
        results.append({
            "alert_id": a.alert_id,
            "patient_name": patient.full_name if patient else "Unknown",
            "alert_message": a.alert_message,
            "created_at": a.created_at,
            "is_resolved": a.is_resolved
        })
    return results

@router.put("/alerts/{alert_id}/resolve", tags=["Alerts"])
def resolve_alert(alert_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] not in ["doctor", "admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    alert = db.query(EmergencyAlert).filter(EmergencyAlert.alert_id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_resolved = True
    db.commit()
    return {"message": "Alert resolved"}

# --- GET PATIENTS (admin: only own hospital's patients, super_admin: all, doctor: only own patients) ---
@router.get("/patients/all", tags=["Patients"])
def get_all_patients(db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] not in ["doctor", "admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    if user["role"] == "super_admin":
        patients = db.query(Patient).all()
    elif user["role"] == "admin":
        admin = db.query(Admin).filter(Admin.admin_id == user["id"]).first()
        doctor_ids = [d.doctor_id for d in db.query(Doctor).filter(Doctor.hospital_id == admin.hospital_id).all()]
        patient_ids = list(set(
            a.patient_id for a in db.query(Appointment).filter(Appointment.doctor_id.in_(doctor_ids)).all()
        ))
        patients = db.query(Patient).filter(Patient.patient_id.in_(patient_ids)).all() if patient_ids else []
    else:  # doctor
        patient_ids = list(set(
            a.patient_id for a in db.query(Appointment).filter(
                Appointment.doctor_id == user["id"],
                Appointment.appointment_status != "cancelled"
            ).all()
        ))
        patients = db.query(Patient).filter(Patient.patient_id.in_(patient_ids)).all() if patient_ids else []

    return [{"patient_id": p.patient_id, "full_name": p.full_name, "age": p.age, "gender": p.gender, "email": p.email, "phone_number": p.phone_number} for p in patients]

@router.get("/patients/{patient_id}/history", tags=["Patients"])
def get_patient_history(patient_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] not in ["doctor", "admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    from app.models import MedicalHistory as MH
    history = db.query(MH).filter(MH.patient_id == patient_id).all()
    assessments = db.query(RiskAssessment).filter(RiskAssessment.patient_id == patient_id).order_by(RiskAssessment.assessment_date.desc()).all()
    return {
        "medical_history": [{"disease": h.disease, "diagnosis_date": str(h.diagnosis_date), "medications": h.medications, "notes": h.notes} for h in history],
        "risk_assessments": [{"risk_score": a.risk_score, "risk_level": a.risk_level, "symptoms": a.symptoms or [], "assessment_date": a.assessment_date} for a in assessments]
    }

@router.post("/history/add", tags=["History"])
def add_history(data: dict, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "patient":
        raise HTTPException(status_code=403, detail="Not authorized")
    from app.models import MedicalHistory as MH
    from datetime import date
    entry = MH(
        patient_id=user["id"],
        disease=data.get("disease"),
        diagnosis_date=date.fromisoformat(data["diagnosisDate"]) if data.get("diagnosisDate") else None,
        medications=data.get("medications"),
        notes=data.get("notes")
    )
    db.add(entry)
    db.commit()
    return {"message": "History added"}

@router.get("/history/mine", tags=["History"])
def get_my_history(db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "patient":
        raise HTTPException(status_code=403, detail="Not authorized")
    from app.models import MedicalHistory as MH
    history = db.query(MH).filter(MH.patient_id == user["id"]).order_by(MH.history_id.desc()).all()
    return [{"history_id": h.history_id, "disease": h.disease, "diagnosis_date": str(h.diagnosis_date), "medications": h.medications, "notes": h.notes} for h in history]

@router.delete("/history/{history_id}", tags=["History"])
def delete_history(history_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    from app.models import MedicalHistory as MH
    entry = db.query(MH).filter(MH.history_id == history_id, MH.patient_id == user["id"]).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(entry)
    db.commit()
    return {"message": "Deleted"}

@router.get("/hospitals/all", tags=["Hospitals"])
def get_hospitals(db: Session = Depends(get_db)):
    hospitals = db.query(Hospital).all()
    results = []
    for h in hospitals:
        resource = db.query(Resource).filter(Resource.hospital_id == h.hospital_id).first()
        results.append({
            "hospital_id": h.hospital_id,
            "hospital_name": h.hospital_name,
            "address": h.address,
            "occupancy_percentage": h.occupancy_percentage,
            "beds_available": resource.beds_available if resource else 0,
            "icu_beds_available": resource.icu_beds_available if resource else 0,
            "ventilators_available": resource.ventilators_available if resource else 0,
            "emergency_rooms_available": resource.emergency_rooms_available if resource else 0,
        })
    return results

@router.get("/hospitals/{hospital_id}/doctors", tags=["Hospitals"])
def get_doctors_by_hospital(hospital_id: int, db: Session = Depends(get_db)):
    doctors = db.query(Doctor).filter(Doctor.hospital_id == hospital_id).all()
    return [{"doctor_id": d.doctor_id, "full_name": d.full_name, "specialization": d.specialization, "department": d.department, "availability_status": d.availability_status} for d in doctors]

@router.get("/doctors/all", tags=["Doctors"])
def get_all_doctors(db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    admin = db.query(Admin).filter(Admin.admin_id == user["id"]).first()
    if user["role"] == "admin" and admin and admin.hospital_id:
        doctors = db.query(Doctor).filter(Doctor.hospital_id == admin.hospital_id).all()
    else:
        doctors = db.query(Doctor).all()
    return [{"doctor_id": d.doctor_id, "full_name": d.full_name, "specialization": d.specialization, "department": d.department, "availability_status": d.availability_status, "hospital_id": d.hospital_id} for d in doctors]

@router.post("/doctors/add", tags=["Doctors"])
def add_doctor(data: dict, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    existing = db.query(Doctor).filter(Doctor.email == data["email"]).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    admin = db.query(Admin).filter(Admin.admin_id == user["id"]).first()
    hospital_id = data.get("hospital_id")
    if user["role"] == "admin":
        hospital_id = admin.hospital_id

    doctor = Doctor(
        full_name=data["full_name"],
        specialization=data["specialization"],
        department=data["department"],
        experience=data.get("experience", 0),
        email=data["email"],
        password_hash=hash_password(data["password"]),
        hospital_id=hospital_id,
        availability_status=True
    )
    db.add(doctor)
    db.commit()
    db.refresh(doctor)
    return {"message": "Doctor added successfully", "doctor_id": doctor.doctor_id}

@router.post("/appointments/book", tags=["Appointments"])
def book_appointment(data: dict, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "patient":
        raise HTTPException(status_code=403, detail="Only patients can book appointments")
    patient = db.query(Patient).filter(Patient.patient_id == user["id"]).first()
    doctor = db.query(Doctor).filter(Doctor.doctor_id == data["doctor_id"]).first()
    from datetime import datetime
    appt = Appointment(
        patient_id=user["id"],
        doctor_id=data["doctor_id"],
        hospital_id=data["hospital_id"],
        booking_time=datetime.now(),
        appointment_status="confirmed",
        priority_level=data.get("priority_level", "Low"),
        notes=data.get("slot", ""),
        patient_name=patient.full_name if patient else "",
        appointment_time=data.get("slot", ""),
        doctor_name=doctor.full_name if doctor else ""
    )
    db.add(appt)
    db.commit()
    return {"message": "Appointment booked successfully"}

@router.get("/appointments/mine", tags=["Appointments"])
def get_my_appointments(db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "patient":
        raise HTTPException(status_code=403, detail="Not authorized")
    appts = db.query(Appointment).filter(
        Appointment.patient_id == user["id"],
        Appointment.appointment_status != "cancelled"
    ).all()
    results = []
    for a in appts:
        doctor = db.query(Doctor).filter(Doctor.doctor_id == a.doctor_id).first()
        hospital = db.query(Hospital).filter(Hospital.hospital_id == a.hospital_id).first()
        results.append({
            "appointment_id": a.appointment_id,
            "doctor_name": doctor.full_name if doctor else "Unknown",
            "specialization": doctor.specialization if doctor else "",
            "hospital_name": hospital.hospital_name if hospital else "Unknown",
            "appointment_time": a.appointment_time,
            "appointment_status": a.appointment_status,
            "priority_level": a.priority_level
        })
    return results

@router.put("/appointments/{appointment_id}/cancel", tags=["Appointments"])
def cancel_appointment(appointment_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "patient":
        raise HTTPException(status_code=403, detail="Not authorized")
    appt = db.query(Appointment).filter(
        Appointment.appointment_id == appointment_id,
        Appointment.patient_id == user["id"]
    ).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    appt.appointment_status = "cancelled"
    db.commit()
    return {"message": "Appointment cancelled"}

@router.get("/appointments/doctor", tags=["Appointments"])
def get_doctor_appointments(db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Not authorized")
    appts = db.query(Appointment).filter(
        Appointment.doctor_id == user["id"],
        Appointment.appointment_status != "cancelled"
    ).all()
    results = []
    for a in appts:
        patient = db.query(Patient).filter(Patient.patient_id == a.patient_id).first()
        results.append({
            "appointment_id": a.appointment_id,
            "patient_id": a.patient_id,
            "patient_name": patient.full_name if patient else "Unknown",
            "patient_age": patient.age if patient else None,
            "patient_gender": patient.gender if patient else None,
            "appointment_time": a.appointment_time,
            "appointment_status": a.appointment_status,
            "priority_level": a.priority_level
        })
    return results

@router.post("/hospitals/add", tags=["Hospitals"])
def add_hospital(data: dict, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if user["role"] != "super_admin":
        raise HTTPException(status_code=403, detail="Only super admin can add hospitals")

    existing = db.query(Admin).filter(Admin.email == data["admin_email"]).first()
    if existing:
        raise HTTPException(status_code=400, detail="Admin email already registered")

    hospital = Hospital(
        hospital_name=data["hospital_name"],
        address=data.get("address", ""),
        latitude=data.get("latitude", 0),
        longitude=data.get("longitude", 0),
        occupancy_percentage=data.get("occupancy_percentage", 0)
    )
    db.add(hospital)
    db.commit()
    db.refresh(hospital)

    resource = Resource(
        hospital_id=hospital.hospital_id,
        beds_available=data.get("beds_available", 0),
        icu_beds_available=data.get("icu_beds_available", 0),
        ventilators_available=data.get("ventilators_available", 0),
        emergency_rooms_available=data.get("emergency_rooms_available", 0)
    )
    db.add(resource)

    admin = Admin(
        full_name=data["admin_name"],
        email=data["admin_email"],
        password_hash=hash_password(data["admin_password"]),
        role="admin",
        hospital_id=hospital.hospital_id
    )
    db.add(admin)
    db.commit()

    return {"message": "Hospital and admin account created successfully", "hospital_id": hospital.hospital_id}

@router.get("/hospitals/recommend", tags=["Hospitals"])
def recommend_hospital(risk_level: str = "Low", db: Session = Depends(get_db)):
    hospitals = db.query(Hospital).all()
    recommendations = []
    for h in hospitals:
        resource = db.query(Resource).filter(Resource.hospital_id == h.hospital_id).first()
        if not resource:
            continue
        score = 100
        score -= h.occupancy_percentage * 0.5
        score += resource.beds_available * 0.5
        if risk_level in ["High", "Critical"]:
            score += resource.icu_beds_available * 2
        recommendations.append({
            "hospital_id": h.hospital_id,
            "hospital_name": h.hospital_name,
            "address": h.address,
            "occupancy_percentage": h.occupancy_percentage,
            "beds_available": resource.beds_available,
            "icu_beds_available": resource.icu_beds_available,
            "suitability_score": round(min(score, 100), 1)
        })
    recommendations.sort(key=lambda x: x["suitability_score"], reverse=True)
    return recommendations
     