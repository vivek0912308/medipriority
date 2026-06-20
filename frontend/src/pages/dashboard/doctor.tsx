import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Activity, Users, AlertTriangle, LogOut, Bell, CheckCircle, User, Heart, Calendar, X, FileText } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = 'http://127.0.0.1:8000'

function getRiskColor(level: string) {
  if (level === 'Critical') return 'text-red-400 bg-red-500/10 border-red-500/30'
  if (level === 'High') return 'text-orange-400 bg-orange-500/10 border-orange-500/30'
  if (level === 'Medium') return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30'
  return 'text-green-400 bg-green-500/10 border-green-500/30'
}

export default function DoctorDashboard() {
  const navigate = useNavigate()
  const name = localStorage.getItem('name') || 'Doctor'
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  const [queue, setQueue] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [patientHistory, setPatientHistory] = useState<any>(null)
  const [historyLoading, setHistoryLoading] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qRes, alRes, apRes] = await Promise.all([
          axios.get(`${API}/assessment/doctor-queue`, { headers }),
          axios.get(`${API}/alerts/all`, { headers }),
          axios.get(`${API}/appointments/doctor`, { headers }),
        ])
        setQueue(qRes.data)
        setAlerts(alRes.data)
        setAppointments(apRes.data)
      } catch { } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const resolveAlert = async (alertId: number) => {
    try {
      await axios.put(`${API}/alerts/${alertId}/resolve`, {}, { headers })
      setAlerts(alerts.filter(a => a.alert_id !== alertId))
    } catch { }
  }

  const viewPatientHistory = async (patient: any) => {
    setSelectedPatient(patient)
    setHistoryLoading(true)
    try {
      const res = await axios.get(`${API}/patients/${patient.patient_id}/history`, { headers })
      setPatientHistory(res.data)
    } catch { } finally {
      setHistoryLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    navigate('/')
  }

  const critical = queue.filter(a => a.risk_level === 'Critical').length
  const high = queue.filter(a => a.risk_level === 'High').length

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="text-blue-400" size={24} />
            <span className="font-bold">MediPriority</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600/20 rounded-full flex items-center justify-center">
              <User className="text-blue-400" size={18} />
            </div>
            <div>
              <div className="text-sm font-medium">{name}</div>
              <div className="text-xs text-slate-400">Doctor</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {[
            { icon: Activity, label: 'Overview', key: 'overview' },
            { icon: Calendar, label: 'My Appointments', key: 'appointments' },
            { icon: Heart, label: 'Patient Queue', key: 'queue' },
            { icon: Bell, label: 'Emergency Alerts', key: 'alerts', badge: alerts.length },
          ].map(item => (
            <button key={item.key} onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition ${activeTab === item.key ? 'bg-blue-600/20 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
              <div className="flex items-center gap-3">
                <item.icon size={18} />
                {item.label}
              </div>
              {item.badge ? <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{item.badge}</span> : null}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="ml-64 p-8">

        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-8">
              <h1 className="text-2xl font-bold">Welcome, {name} 👨‍⚕️</h1>
              <p className="text-slate-400 text-sm mt-1">Your patient overview</p>
            </div>
            <div className="grid grid-cols-4 gap-6 mb-8">
              {[
                { label: 'My Appointments', value: appointments.length, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                { label: 'Critical Cases', value: critical, color: 'text-red-400', bg: 'bg-red-500/10' },
                { label: 'High Risk', value: high, color: 'text-orange-400', bg: 'bg-orange-500/10' },
                { label: 'Active Alerts', value: alerts.length, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
              ].map((s, i) => (
                <div key={i} className={`${s.bg} border border-slate-800 rounded-2xl p-6`}>
                  <div className={`text-3xl font-bold ${s.color} mb-1`}>{loading ? '...' : s.value}</div>
                  <div className="text-sm text-slate-400">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
              <h2 className="font-semibold mb-4">Your Critical & High Risk Patients</h2>
              {queue.filter(a => ['Critical', 'High'].includes(a.risk_level)).length === 0 ? (
                <p className="text-slate-400 text-sm">No critical patients right now.</p>
              ) : (
                <div className="space-y-3">
                  {queue.filter(a => ['Critical', 'High'].includes(a.risk_level)).map(a => (
                    <div key={a.assessment_id} className="flex items-center justify-between bg-slate-800/60 rounded-xl p-4">
                      <div className="flex items-center gap-3">
                        <User size={16} className="text-slate-400" />
                        <div>
                          <div className="font-medium text-sm">{a.patient_name}</div>
                          <div className="text-xs text-slate-500">Age: {a.patient_age || 'N/A'}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold">{a.risk_score}/100</span>
                        <span className={`text-xs px-3 py-1 rounded-full border font-medium ${getRiskColor(a.risk_level)}`}>{a.risk_level}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'appointments' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-8">
              <h1 className="text-2xl font-bold">My Appointments</h1>
              <p className="text-slate-400 text-sm mt-1">Click a patient to view their medical history</p>
            </div>
            {appointments.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
                No appointments yet
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map(a => (
                  <motion.div key={a.appointment_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center">
                        <User className="text-blue-400" size={18} />
                      </div>
                      <div>
                        <div className="font-medium">{a.patient_name}</div>
                        <div className="text-xs text-slate-500">Age: {a.patient_age || 'N/A'} · {a.patient_gender || 'N/A'}</div>
                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                          <Calendar size={11} /> {a.appointment_time}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-1 rounded-full border ${a.priority_level === 'Critical' ? 'text-red-400 border-red-500/30 bg-red-500/10' : 'text-green-400 border-green-500/30 bg-green-500/10'}`}>
                        {a.priority_level}
                      </span>
                      <button onClick={() => viewPatientHistory(a)}
                        className="flex items-center gap-1 text-xs bg-slate-700 hover:bg-slate-600 rounded-lg px-3 py-2 transition">
                        <FileText size={12} /> View History
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'queue' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-8">
              <h1 className="text-2xl font-bold">My Patient Priority Queue</h1>
              <p className="text-slate-400 text-sm mt-1">Your booked patients, sorted by risk score — highest first</p>
            </div>
            {queue.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
                No patients in your queue yet. Patients appear here once they book with you and complete a risk assessment.
              </div>
            ) : (
              <div className="space-y-3">
                {queue.map((a, i) => (
                  <motion.div key={a.assessment_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-slate-400 font-bold text-sm">{i + 1}</div>
                      <div>
                        <div className="font-medium">{a.patient_name}</div>
                        <div className="text-xs text-slate-500">Symptoms: {a.symptoms.slice(0, 3).join(', ')}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold">{a.risk_score}/100</span>
                      <span className={`text-xs px-3 py-1 rounded-full border font-medium ${getRiskColor(a.risk_level)}`}>{a.risk_level}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'alerts' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-8"><h1 className="text-2xl font-bold">Emergency Alerts</h1></div>
            {alerts.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center">
                <CheckCircle className="mx-auto text-green-400 mb-3" size={40} />
                <p className="text-slate-400">No active emergency alerts</p>
              </div>
            ) : (
              <div className="space-y-4">
                {alerts.map(a => (
                  <div key={a.alert_id} className="bg-red-500/5 border border-red-500/30 rounded-2xl p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <AlertTriangle className="text-red-400" size={24} />
                      <div>
                        <div className="font-semibold text-red-400">🚨 {a.patient_name}</div>
                        <div className="text-sm text-slate-400">{a.alert_message}</div>
                        <div className="text-xs text-slate-500 mt-1">{new Date(a.created_at).toLocaleString()}</div>
                      </div>
                    </div>
                    <button onClick={() => resolveAlert(a.alert_id)}
                      className="flex items-center gap-2 bg-green-600/20 hover:bg-green-600/30 text-green-400 border border-green-500/30 rounded-xl px-4 py-2 text-sm transition">
                      <CheckCircle size={16} /> Resolve
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Patient History Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold">{selectedPatient.patient_name}</h2>
                <p className="text-sm text-slate-400">Age: {selectedPatient.patient_age || 'N/A'} · {selectedPatient.patient_gender || 'N/A'}</p>
              </div>
              <button onClick={() => { setSelectedPatient(null); setPatientHistory(null) }} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>

            {historyLoading ? (
              <p className="text-slate-400 text-center py-8">Loading...</p>
            ) : patientHistory ? (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-slate-300 mb-3 flex items-center gap-2">
                    <FileText size={16} className="text-blue-400" /> Medical Records
                  </h3>
                  {patientHistory.medical_history.length === 0 ? (
                    <p className="text-slate-500 text-sm">No medical records</p>
                  ) : (
                    <div className="space-y-2">
                      {patientHistory.medical_history.map((h: any, i: number) => (
                        <div key={i} className="bg-slate-800 rounded-xl p-3">
                          <div className="font-medium text-sm">{h.disease}</div>
                          {h.medications && <div className="text-xs text-slate-400 mt-1">Medications: {h.medications}</div>}
                          {h.notes && <div className="text-xs text-slate-500 mt-1">{h.notes}</div>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-300 mb-3 flex items-center gap-2">
                    <Heart size={16} className="text-red-400" /> Risk Assessment History
                  </h3>
                  {patientHistory.risk_assessments.length === 0 ? (
                    <p className="text-slate-500 text-sm">No assessments yet</p>
                  ) : (
                    <div className="space-y-2">
                      {patientHistory.risk_assessments.map((a: any, i: number) => (
                        <div key={i} className="bg-slate-800 rounded-xl p-3 flex items-center justify-between">
                          <div>
                            <div className="font-medium text-sm">Score: {a.risk_score}/100</div>
                            <div className="text-xs text-slate-500">{a.symptoms.slice(0, 3).join(', ')}</div>
                            <div className="text-xs text-slate-500">{new Date(a.assessment_date).toLocaleDateString()}</div>
                          </div>
                          <span className={`text-xs font-medium ${a.risk_level === 'Critical' ? 'text-red-400' : a.risk_level === 'High' ? 'text-orange-400' : a.risk_level === 'Medium' ? 'text-yellow-400' : 'text-green-400'}`}>
                            {a.risk_level}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </motion.div>
        </div>
      )}
    </div>
  )
}
 