import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Activity, Building2, LogOut, User, Globe, TrendingUp, AlertTriangle, CheckCircle, Plus, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = 'http://127.0.0.1:8000'

export default function SuperAdminDashboard() {
  const navigate = useNavigate()
  const name = localStorage.getItem('name') || 'Super Admin'
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  const [hospitals, setHospitals] = useState<any[]>([])
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [assessments, setAssessments] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [showAddHospital, setShowAddHospital] = useState(false)
  const [adding, setAdding] = useState(false)
  const [hospForm, setHospForm] = useState({
    hospital_name: '', address: '', beds_available: '', icu_beds_available: '',
    ventilators_available: '', emergency_rooms_available: '',
    admin_name: '', admin_email: '', admin_password: ''
  })

  const fetchAll = async () => {
    try {
      const [hRes, rRes, aRes, pRes, alRes] = await Promise.all([
        axios.get(`${API}/hospitals/all`),
        axios.get(`${API}/hospitals/recommend?risk_level=High`),
        axios.get(`${API}/assessment/all`, { headers }),
        axios.get(`${API}/patients/all`, { headers }),
        axios.get(`${API}/alerts/all`, { headers }),
      ])
      setHospitals(hRes.data)
      setRecommendations(rRes.data)
      setAssessments(aRes.data)
      setPatients(pRes.data)
      setAlerts(alRes.data)
    } catch { } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [])

  const addHospital = async () => {
    if (!hospForm.hospital_name || !hospForm.admin_email || !hospForm.admin_password) return
    setAdding(true)
    try {
      await axios.post(`${API}/hospitals/add`, {
        ...hospForm,
        beds_available: parseInt(hospForm.beds_available) || 0,
        icu_beds_available: parseInt(hospForm.icu_beds_available) || 0,
        ventilators_available: parseInt(hospForm.ventilators_available) || 0,
        emergency_rooms_available: parseInt(hospForm.emergency_rooms_available) || 0,
      }, { headers })
      setHospForm({ hospital_name: '', address: '', beds_available: '', icu_beds_available: '', ventilators_available: '', emergency_rooms_available: '', admin_name: '', admin_email: '', admin_password: '' })
      setShowAddHospital(false)
      fetchAll()
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to add hospital')
    } finally {
      setAdding(false)
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="text-blue-400" size={24} />
            <span className="font-bold">MediPriority</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-600/20 rounded-full flex items-center justify-center">
              <User className="text-yellow-400" size={18} />
            </div>
            <div>
              <div className="text-sm font-medium">{name}</div>
              <div className="text-xs text-slate-400">Super Admin</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {[
            { icon: Globe, label: 'Network Overview', key: 'overview' },
            { icon: Building2, label: 'Hospitals', key: 'hospitals' },
            { icon: TrendingUp, label: 'Load Balancing', key: 'balancing' },
            { icon: AlertTriangle, label: 'Alerts', key: 'alerts', badge: alerts.length },
          ].map(item => (
            <button key={item.key} onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition ${activeTab === item.key ? 'bg-yellow-600/20 text-yellow-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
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
              <h1 className="text-2xl font-bold">Network Overview 🌐</h1>
              <p className="text-slate-400 text-sm mt-1">Real-time stats across the entire hospital network</p>
            </div>
            <div className="grid grid-cols-4 gap-6 mb-8">
              {[
                { label: 'Hospitals', value: hospitals.length, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                { label: 'Total Patients', value: patients.length, color: 'text-green-400', bg: 'bg-green-500/10' },
                { label: 'Assessments', value: assessments.length, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                { label: 'Active Alerts', value: alerts.length, color: 'text-red-400', bg: 'bg-red-500/10' },
              ].map((s, i) => (
                <div key={i} className={`${s.bg} border border-slate-800 rounded-2xl p-6`}>
                  <div className={`text-3xl font-bold ${s.color} mb-1`}>{loading ? '...' : s.value}</div>
                  <div className="text-sm text-slate-400">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
              <h2 className="font-semibold mb-4">Network Risk Breakdown</h2>
              <div className="grid grid-cols-4 gap-4">
                {['Critical', 'High', 'Medium', 'Low'].map(level => {
                  const count = assessments.filter(a => a.risk_level === level).length
                  const colors: Record<string, string> = { Critical: 'text-red-400', High: 'text-orange-400', Medium: 'text-yellow-400', Low: 'text-green-400' }
                  const bgs: Record<string, string> = { Critical: 'bg-red-500/10', High: 'bg-orange-500/10', Medium: 'bg-yellow-500/10', Low: 'bg-green-500/10' }
                  return (
                    <div key={level} className={`${bgs[level]} border border-slate-800 rounded-xl p-4 text-center`}>
                      <div className={`text-2xl font-bold ${colors[level]}`}>{count}</div>
                      <div className="text-xs text-slate-400 mt-1">{level} Risk</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'hospitals' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold">Hospital Network</h1>
                <p className="text-slate-400 text-sm mt-1">All hospitals and their current capacity</p>
              </div>
              <button onClick={() => setShowAddHospital(true)} className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 rounded-xl px-5 py-3 font-semibold transition text-slate-950">
                <Plus size={18} /> Add Hospital
              </button>
            </div>
            {hospitals.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
                No hospitals in the network yet.
              </div>
            ) : (
              <div className="grid gap-4">
                {hospitals.map(h => (
                  <div key={h.hospital_id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{h.hospital_name}</h3>
                        <p className="text-sm text-slate-400">{h.address}</p>
                      </div>
                      <span className={`text-sm px-3 py-1 rounded-full ${h.occupancy_percentage > 80 ? 'bg-red-500/20 text-red-400' : h.occupancy_percentage > 60 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}`}>
                        {h.occupancy_percentage}% full
                      </span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full mb-3">
                      <div className={`h-2 rounded-full ${h.occupancy_percentage > 80 ? 'bg-red-500' : h.occupancy_percentage > 60 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${h.occupancy_percentage}%` }} />
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {[
                        { label: 'Beds', value: h.beds_available },
                        { label: 'ICU', value: h.icu_beds_available },
                        { label: 'Ventilators', value: h.ventilators_available },
                        { label: 'Emergency', value: h.emergency_rooms_available },
                      ].map((r, i) => (
                        <div key={i} className="bg-slate-800 rounded-lg p-2 text-center">
                          <div className="font-bold text-blue-400">{r.value}</div>
                          <div className="text-xs text-slate-500">{r.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'balancing' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-8">
              <h1 className="text-2xl font-bold">AI Load Balancing</h1>
              <p className="text-slate-400 text-sm mt-1">Smart hospital recommendations based on capacity and patient risk</p>
            </div>
            {recommendations.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
                No hospitals to balance yet.
              </div>
            ) : (
              <div className="grid gap-4">
                {recommendations.map((h, i) => (
                  <motion.div key={h.hospital_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className={`border rounded-2xl p-6 ${i === 0 ? 'bg-blue-600/10 border-blue-500/30' : 'bg-slate-900/60 border-slate-800'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{h.hospital_name}</h3>
                          {i === 0 && <span className="text-xs bg-blue-600/30 text-blue-400 px-2 py-0.5 rounded-full">Best Match</span>}
                        </div>
                        <p className="text-sm text-slate-400">{h.address}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-400">{h.suitability_score}</div>
                        <div className="text-xs text-slate-400">Suitability Score</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      <div className="bg-slate-800/60 rounded-lg p-2 text-center">
                        <div className="font-bold">{h.beds_available}</div>
                        <div className="text-xs text-slate-400">Beds</div>
                      </div>
                      <div className="bg-slate-800/60 rounded-lg p-2 text-center">
                        <div className="font-bold">{h.icu_beds_available}</div>
                        <div className="text-xs text-slate-400">ICU</div>
                      </div>
                      <div className="bg-slate-800/60 rounded-lg p-2 text-center">
                        <div className={`font-bold ${h.occupancy_percentage > 80 ? 'text-red-400' : 'text-green-400'}`}>{h.occupancy_percentage}%</div>
                        <div className="text-xs text-slate-400">Occupancy</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'alerts' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-8"><h1 className="text-2xl font-bold">Network Alerts</h1></div>
            {alerts.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center">
                <CheckCircle className="mx-auto text-green-400 mb-3" size={40} />
                <p className="text-slate-400">No active alerts across the network</p>
              </div>
            ) : (
              <div className="space-y-4">
                {alerts.map(a => (
                  <div key={a.alert_id} className="bg-red-500/5 border border-red-500/30 rounded-2xl p-5">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="text-red-400" size={20} />
                      <div>
                        <div className="font-semibold text-red-400">🚨 {a.patient_name}</div>
                        <div className="text-sm text-slate-400">{a.alert_message}</div>
                        <div className="text-xs text-slate-500 mt-1">{new Date(a.created_at).toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Add Hospital Modal */}
      {showAddHospital && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Add New Hospital</h2>
              <button onClick={() => setShowAddHospital(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Hospital Name</label>
                <input type="text" placeholder="Sunrise Hospital" value={hospForm.hospital_name}
                  onChange={e => setHospForm({ ...hospForm, hospital_name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition" />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Address</label>
                <input type="text" placeholder="Banjara Hills, Hyderabad" value={hospForm.address}
                  onChange={e => setHospForm({ ...hospForm, address: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Beds Available</label>
                  <input type="number" placeholder="20" value={hospForm.beds_available}
                    onChange={e => setHospForm({ ...hospForm, beds_available: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition" />
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">ICU Beds</label>
                  <input type="number" placeholder="5" value={hospForm.icu_beds_available}
                    onChange={e => setHospForm({ ...hospForm, icu_beds_available: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition" />
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Ventilators</label>
                  <input type="number" placeholder="3" value={hospForm.ventilators_available}
                    onChange={e => setHospForm({ ...hospForm, ventilators_available: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition" />
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Emergency Rooms</label>
                  <input type="number" placeholder="2" value={hospForm.emergency_rooms_available}
                    onChange={e => setHospForm({ ...hospForm, emergency_rooms_available: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition" />
                </div>
              </div>
              <hr className="border-slate-800" />
              <p className="text-sm text-slate-400">Hospital Admin Account</p>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Admin Name</label>
                <input type="text" placeholder="Hospital Admin" value={hospForm.admin_name}
                  onChange={e => setHospForm({ ...hospForm, admin_name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition" />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Admin Email (login)</label>
                <input type="email" placeholder="admin@sunrise.com" value={hospForm.admin_email}
                  onChange={e => setHospForm({ ...hospForm, admin_email: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition" />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Admin Password (login)</label>
                <input type="text" placeholder="Set a password" value={hospForm.admin_password}
                  onChange={e => setHospForm({ ...hospForm, admin_password: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition" />
              </div>
              <button onClick={addHospital} disabled={adding}
                className="w-full bg-yellow-600 hover:bg-yellow-500 disabled:opacity-50 rounded-xl py-3 font-semibold text-slate-950 transition">
                {adding ? 'Creating...' : 'Create Hospital'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
} 
