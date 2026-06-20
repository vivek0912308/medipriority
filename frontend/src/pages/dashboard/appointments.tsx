import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Activity, Calendar, Clock, User, Plus, X, CheckCircle, Building2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = 'http://127.0.0.1:8000'
const slots = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM']

export default function Appointments() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  const [appointments, setAppointments] = useState<any[]>([])
  const [hospitals, setHospitals] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [showBooking, setShowBooking] = useState(false)
  const [step, setStep] = useState(1)
  const [selectedHospital, setSelectedHospital] = useState<any>(null)
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null)
  const [selectedSlot, setSelectedSlot] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchAppointments()
    fetchHospitals()
  }, [])

  const fetchAppointments = async () => {
    try {
      const res = await axios.get(`${API}/appointments/mine`, { headers })
      setAppointments(res.data)
    } catch { }
  }

  const fetchHospitals = async () => {
    try {
      const res = await axios.get(`${API}/hospitals/all`)
      setHospitals(res.data)
    } catch { }
  }

  const fetchDoctors = async (hospitalId: number) => {
    try {
      const res = await axios.get(`${API}/hospitals/${hospitalId}/doctors`)
      setDoctors(res.data)
    } catch { }
  }

  const selectHospital = (h: any) => {
    setSelectedHospital(h)
    fetchDoctors(h.hospital_id)
    setStep(2)
  }

  const selectDoctor = (d: any) => {
    setSelectedDoctor(d)
    setStep(3)
  }

  const bookAppointment = async () => {
    if (!selectedHospital || !selectedDoctor || !selectedSlot) return
    setLoading(true)
    try {
      await axios.post(`${API}/appointments/book`, {
        hospital_id: selectedHospital.hospital_id,
        doctor_id: selectedDoctor.doctor_id,
        slot: selectedSlot,
        priority_level: 'Low'
      }, { headers })
      await fetchAppointments()
      setShowBooking(false)
      setStep(1)
      setSelectedHospital(null)
      setSelectedDoctor(null)
      setSelectedSlot('')
    } catch { } finally {
      setLoading(false)
    }
  }

  const cancelAppointment = async (appointmentId: number) => {
    try {
      await axios.put(`${API}/appointments/${appointmentId}/cancel`, {}, { headers })
      await fetchAppointments()
    } catch { }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="text-blue-400" size={24} />
            <span className="font-bold">MediPriority</span>
          </div>
          <button onClick={() => navigate('/dashboard/patient')} className="text-sm text-slate-400 hover:text-white transition">← Back to Dashboard</button>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-4 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Appointments</h1>
            <p className="text-slate-400">Manage your consultations</p>
          </div>
          <button onClick={() => { setShowBooking(true); setStep(1) }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 rounded-xl px-5 py-3 font-semibold transition">
            <Plus size={18} /> Book Appointment
          </button>
        </div>

        {appointments.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center">
            <Calendar className="mx-auto text-slate-600 mb-4" size={40} />
            <p className="text-slate-400">No appointments booked yet</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {appointments.map(a => (
              <motion.div key={a.appointment_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center">
                    <User className="text-blue-400" size={20} />
                  </div>
                  <div>
                    <div className="font-semibold">{a.doctor_name}</div>
                    <div className="text-sm text-slate-400">{a.specialization}</div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1"><Building2 size={12} /> {a.hospital_name}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {a.appointment_time}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-green-400 text-xs bg-green-500/10 border border-green-500/30 rounded-full px-3 py-1">
                    <CheckCircle size={12} /> {a.appointment_status}
                  </span>
                  <button
                    onClick={() => cancelAppointment(a.appointment_id)}
                    className="flex items-center gap-1 text-xs text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-full px-3 py-1 transition"
                  >
                    <X size={12} /> Cancel
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {showBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">
                {step === 1 ? 'Select Hospital' : step === 2 ? 'Select Doctor' : 'Select Time Slot'}
              </h2>
              <button onClick={() => setShowBooking(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>

            <div className="flex gap-2 mb-6">
              {[1, 2, 3].map(s => (
                <div key={s} className={`flex-1 h-1 rounded-full ${step >= s ? 'bg-blue-600' : 'bg-slate-700'}`} />
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-3">
                {hospitals.length === 0 ? (
                  <p className="text-slate-400 text-sm text-center py-4">No hospitals available</p>
                ) : hospitals.map(h => (
                  <button key={h.hospital_id} onClick={() => selectHospital(h)}
                    className="w-full text-left bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl p-4 transition">
                    <div className="font-medium">{h.hospital_name}</div>
                    <div className="text-sm text-slate-400">{h.address}</div>
                    <div className="flex gap-4 mt-2 text-xs text-slate-500">
                      <span>Beds: {h.beds_available}</span>
                      <span>ICU: {h.icu_beds_available}</span>
                      <span>{h.occupancy_percentage}% full</span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div>
                <button onClick={() => setStep(1)} className="text-sm text-slate-400 hover:text-white mb-4 transition">← Back</button>
                <div className="space-y-3">
                  {doctors.length === 0 ? (
                    <p className="text-slate-400 text-sm text-center py-4">No doctors at this hospital</p>
                  ) : doctors.map(d => (
                    <button key={d.doctor_id} onClick={() => selectDoctor(d)}
                      disabled={!d.availability_status}
                      className={`w-full text-left border rounded-xl p-4 transition ${d.availability_status ? 'bg-slate-800 hover:bg-slate-700 border-slate-700' : 'bg-slate-800/40 border-slate-800 opacity-50 cursor-not-allowed'}`}>
                      <div className="font-medium">{d.full_name}</div>
                      <div className="text-sm text-slate-400">{d.specialization} — {d.department}</div>
                      <div className={`text-xs mt-1 ${d.availability_status ? 'text-green-400' : 'text-red-400'}`}>
                        {d.availability_status ? '● Available' : '● Unavailable'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <button onClick={() => setStep(2)} className="text-sm text-slate-400 hover:text-white mb-4 transition">← Back</button>
                <div className="bg-slate-800 rounded-xl p-3 mb-4">
                  <div className="font-medium text-sm">{selectedDoctor?.full_name}</div>
                  <div className="text-xs text-slate-400">{selectedHospital?.hospital_name}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-6">
                  {slots.map(s => (
                    <button key={s} onClick={() => setSelectedSlot(s)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition ${selectedSlot === s ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-500'}`}>
                      {s}
                    </button>
                  ))}
                </div>
                <button onClick={bookAppointment} disabled={!selectedSlot || loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl py-3 font-semibold transition">
                  {loading ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  )
}
