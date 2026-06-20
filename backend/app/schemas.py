from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class PatientRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    age: Optional[int] = None
    gender: Optional[str] = None
    phone_number: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    role: str
    name: str

class AssessmentSubmit(BaseModel):
    heart_rate: int
    blood_pressure: str
    spo2: float
    temperature: float
    respiratory_rate: int
    symptoms: List[str]
    existing_conditions: List[str]
    risk_score: float
    risk_level: str

class AssessmentResponse(BaseModel):
    assessment_id: int
    patient_id: int
    patient_name: Optional[str] = None
    patient_age: Optional[int] = None
    symptoms: List[str]
    risk_score: float
    risk_level: str
    assessment_date: datetime

    class Config:
        from_attributes = True

class HospitalResponse(BaseModel):
    hospital_id: int
    hospital_name: str
    address: Optional[str] = None
    occupancy_percentage: Optional[float] = None
    beds_available: Optional[int] = None
    icu_beds_available: Optional[int] = None
    suitability_score: Optional[float] = None

    class Config:
        from_attributes = True