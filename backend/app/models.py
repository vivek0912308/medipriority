from sqlalchemy import Column, Integer, String, DateTime, Boolean, Float, Date, func
from sqlalchemy.dialects.postgresql import ARRAY
from app.database import Base

class Patient(Base):
    __tablename__ = "patients"
    patient_id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    age = Column(Integer)
    gender = Column(String(10))
    blood_group = Column(String(5))
    phone_number = Column(String(15))
    address = Column(String)
    allergies = Column(String)
    chronic_conditions = Column(String)
    emergency_contact = Column(String(15))
    created_at = Column(DateTime, server_default=func.now())

class Doctor(Base):
    __tablename__ = "doctors"
    doctor_id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    specialization = Column(String(100))
    department = Column(String(100))
    experience = Column(Integer)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    hospital_id = Column(Integer)
    availability_status = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

class Admin(Base):
    __tablename__ = "admins"
    admin_id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String(20))
    hospital_id = Column(Integer)
    created_at = Column(DateTime, server_default=func.now())

class RiskAssessment(Base):
    __tablename__ = "risk_assessments"
    assessment_id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer)
    symptoms = Column(ARRAY(String))
    heart_rate = Column(Integer)
    blood_pressure = Column(String(20))
    spo2 = Column(Float)
    temperature = Column(Float)
    respiratory_rate = Column(Integer)
    existing_conditions = Column(ARRAY(String))
    risk_score = Column(Float)
    risk_level = Column(String(20))
    recommendations = Column(String)
    assessment_date = Column(DateTime, server_default=func.now())

class Hospital(Base):
    __tablename__ = "hospitals"
    hospital_id = Column(Integer, primary_key=True, index=True)
    hospital_name = Column(String(200), nullable=False)
    address = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    occupancy_percentage = Column(Float, default=0)
    created_at = Column(DateTime, server_default=func.now())

class Resource(Base):
    __tablename__ = "resources"
    resource_id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer)
    beds_available = Column(Integer, default=0)
    icu_beds_available = Column(Integer, default=0)
    ventilators_available = Column(Integer, default=0)
    emergency_rooms_available = Column(Integer, default=0)
    updated_at = Column(DateTime, server_default=func.now())

class Appointment(Base):
    __tablename__ = "appointments"
    appointment_id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer)
    doctor_id = Column(Integer)
    hospital_id = Column(Integer)
    booking_time = Column(DateTime)
    appointment_status = Column(String(20), default='pending')
    priority_level = Column(String(20))
    notes = Column(String)
    patient_name = Column(String(100))
    appointment_time = Column(String(20))
    doctor_name = Column(String(100))
    created_at = Column(DateTime, server_default=func.now())

class EmergencyAlert(Base):
    __tablename__ = "emergency_alerts"
    alert_id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer)
    assessment_id = Column(Integer)
    alert_message = Column(String)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())

class MedicalHistory(Base):
    __tablename__ = "medical_history"
    history_id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer)
    disease = Column(String(200))
    diagnosis_date = Column(Date)
    medications = Column(String)
    surgeries = Column(String)
    notes = Column(String)
    created_at = Column(DateTime, server_default=func.now())