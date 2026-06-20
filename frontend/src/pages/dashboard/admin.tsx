import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Activity, Users, LogOut, Bell, User, BarChart3, CheckCircle, AlertTriangle, Stethoscope, Plus, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = 'http://127.0.0.1:8000'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const name = localStorage.getItem('name') || 'Admin'
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  const [assessments, setAssessments] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [showAddDoctor, setShowAddDoctor] = useState(false)
  const [adding, setAdding] = useState(false)
  const [docForm, setDocForm] = useState({
    full_name: '', specialization: '', department: '', experience: '', email: '', password: ''
  })

  const fetchAll = async () => {
    try {
      const [aRes, alRes, pRes, dRes] = await Promise.all([
        axios.get(`${API}/assessment/all`, { headers }),
        axios.get(`${API}/alerts/all`, { headers }),
        axios.get(`${API}/patients/all`, { headers }),
        axios.get(`${API}/doctors/all`, { headers }),
      ])
      setAssessments(aRes.data)
      setAlerts(alRes.data)
      setPatients(pRes.data)
      setDoctors(dRes.data)
    } catch { } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [])

  const resolveAlert = async (alertId: number) => {
    try {
      await axios.put(`${API}/alerts/${alertId}/resolve`, {}, { headers })
      setAlerts(alerts.filter(a => a.alert_id !== alertId))
    } catch { }
  }

  const addDoctor = async () => {
    if (!docForm.full_name || !docForm.email || !docForm.password) return
    setAdding(true)
    try {
      await axios.post(`${API}/doctors/add`, {
        ...docForm,
        experience: parseInt(docForm.experience) || 0
      }, { headers })
      setDocForm({ full_name: '', specialization: '', department: '', experience: '', email: '', password: '' })
      setShowAddDoctor(false)
      fetchAll()
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to add doctor')
    } finally {
      setAdding(false)
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    navigate('/')
  }

  const critical = assessments.filter(a => a.risk_level === 'Critical').length

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="text-blue-400" size={24} />
            <span className="font-bold">MediPriority</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-600/20 rounded-full flex items-center justify-center">
              <User className="text-purple-400" size={18} />
            </div>
            <div>
              <div className="text-sm font-medium">{name}</div>
              <div className="text-xs text-slate-400">Hospital Admin</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {[
            { icon: BarChart3, label: 'Overview', key: 'overview' },
            { icon: Users, label: 'Patients', key: 'patients' },
            { icon: Stethoscope, label: 'My Doctors', key: 'doctors' },
            { icon: Bell, label: 'Alerts', key: 'alerts', badge: alerts.length },
          ].map(item => (
            <button key={item.key} onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition ${activeTab === item.key ? 'bg-purple-600/20 text-purple-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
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

      <div className="ml-64 p-8">

        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-8">
              <h1 className="text-2xl font-bold">Hospital Admin Dashboard</h1>
              <p className="text-slate-400 text-sm mt-1">Your hospital's performance overview</p>
            </div>
            <div className="grid grid-cols-4 gap-6 mb-8">
              {[
                { label: 'Total Patients', value: patients.length, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                { label: 'Critical Cases', value: critical, color: 'text-red-400', bg: 'bg-red-500/10' },
                { label: 'Active Alerts', value: alerts.length, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
                { label: 'My Doctors', value: doctors.length, color: 'text-green-400', bg: 'bg-green-500/10' },
              ].map((s, i) => (
                <div key={i} className={`${s.bg} border border-slate-800 rounded-2xl p-6`}>
                  <div className={`text-3xl font-bold ${s.color} mb-1`}>{loading ? '...' : s.value}</div>
                  <div className="text-sm text-slate-400">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
              <h2 className="font-semibold mb-4">Risk Distribution</h2>
              <div className="grid grid-cols-4 gap-4">
                {['Critical', 'High', 'Medium', 'Low'].map(level => {
                  const count = assessments.filter(a => a.risk_level === level).length
                  const pct = assessments.length > 0 ? Math.round((count / assessments.length) * 100) : 0
                  const colors: Record<string, string> = { Critical: 'bg-red-500', High: 'bg-orange-500', Medium: 'bg-yellow-500', Low: 'bg-green-500' }
                  return (
                    <div key={level} className="text-center">
                      <div className="text-2xl font-bold mb-1">{count}</div>
                      <div className="text-xs text-slate-400 mb-2">{level}</div>
                      <div className="h-2 bg-slate-800 rounded-full">
                        <div className={`h-2 ${colors[level]} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'patients' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-8"><h1 className="text-2xl font-bold">Patient Records</h1></div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left p-4 text-sm text-slate-400">Name</th>
                    <th className="text-left p-4 text-sm text-slate-400">Age</th>
                    <th className="text-left p-4 text-sm text-slate-400">Gender</th>
                    <th className="text-left p-4 text-sm text-slate-400">Email</th>
                    <th className="text-left p-4 text-sm text-slate-400">Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map(p => (
                    <tr key={p.patient_id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition">
                      <td className="p-4 text-sm font-medium">{p.full_name}</td>
                      <td className="p-4 text-sm text-slate-400">{p.age || 'N/A'}</td>
                      <td className="p-4 text-sm text-slate-400">{p.gender || 'N/A'}</td>
                      <td className="p-4 text-sm text-slate-400">{p.email}</td>
                      <td className="p-4 text-sm text-slate-400">{p.phone_number || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'doctors' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold">My Hospital Doctors</h1>
                <p className="text-slate-400 text-sm mt-1">Doctors assigned to your hospital</p>
              </div>
              <button onClick={() => setShowAddDoctor(true)} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 rounded-xl px-5 py-3 font-semibold transition">
                <Plus size={18} /> Add Doctor
              </button>
            </div>
            {doctors.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
                No doctors assigned to your hospital yet.
              </div>
            ) : (
              <div className="grid gap-4">
                {doctors.map(d => (
                  <div key={d.doctor_id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center">
                        <Stethoscope className="text-blue-400" size={18} />
                      </div>
                      <div>
                        <div className="font-medium">{d.full_name}</div>
                        <div className="text-sm text-slate-400">{d.specialization} — {d.department}</div>
                      </div>
                    </div>
                    <span className={`text-sm px-3 py-1 rounded-full border ${d.availability_status ? 'text-green-400 bg-green-500/10 border-green-500/30' : 'text-red-400 bg-red-500/10 border-red-500/30'}`}>
                      {d.availability_status ? '● Available' : '● Unavailable'}
                    </span>
                  </div>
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
                <p className="text-slate-400">No active alerts</p>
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
                      </div>
                    </div>
                    <button onClick={() => resolveAlert(a.alert_id)} className="flex items-center gap-2 bg-green-600/20 hover:bg-green-600/30 text-green-400 border border-green-500/30 rounded-xl px-4 py-2 text-sm transition">
                      <CheckCircle size={16} /> Resolve
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Add Doctor Modal */}
      {showAddDoctor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Add New Doctor</h2>
              <button onClick={() => setShowAddDoctor(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Full Name</label>
                <input type="text" placeholder="Dr. John Doe" value={docForm.full_name}
                  onChange={e => setDocForm({ ...docForm, full_name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Specialization</label>
                  <input type="text" placeholder="Cardiologist" value={docForm.specialization}
                    onChange={e => setDocForm({ ...docForm, specialization: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition" />
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Department</label>
                  <input type="text" placeholder="Cardiology" value={docForm.department}
                    onChange={e => setDocForm({ ...docForm, department: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition" />
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Experience (years)</label>
                <input type="number" placeholder="5" value={docForm.experience}
                  onChange={e => setDocForm({ ...docForm, experience: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition" />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Email (login)</label>
                <input type="email" placeholder="doctor@hospital.com" value={docForm.email}
                  onChange={e => setDocForm({ ...docForm, email: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition" />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Password (login)</label>
                <input type="text" placeholder="Set a password" value={docForm.password}
                  onChange={e => setDocForm({ ...docForm, password: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition" />
              </div>
              <button onClick={addDoctor} disabled={adding}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 rounded-xl py-3 font-semibold transition">
                {adding ? 'Adding...' : 'Add Doctor'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
} 
