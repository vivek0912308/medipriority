import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import PatientDashboard from './pages/dashboard/Patient'
import RiskAssessment from './pages/dashboard/RiskAssessment'
import Appointments from './pages/dashboard/Appointments'
import MedicalHistory from './pages/dashboard/MedicalHistory'
import DoctorDashboard from './pages/dashboard/Doctor'
import AdminDashboard from './pages/dashboard/Admin'
import SuperAdminDashboard from './pages/dashboard/SuperAdmin'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard/patient" element={<PatientDashboard />} />
        <Route path="/dashboard/risk-assessment" element={<RiskAssessment />} />
        <Route path="/dashboard/appointments" element={<Appointments />} />
        <Route path="/dashboard/medical-history" element={<MedicalHistory />} />
        <Route path="/dashboard/doctor" element={<DoctorDashboard />} />
        <Route path="/dashboard/admin" element={<AdminDashboard />} />
        <Route path="/dashboard/super_admin" element={<SuperAdminDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App