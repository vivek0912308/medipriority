import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Activity, FileText, Plus, X, Pill, Calendar, AlertCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = 'http://127.0.0.1:8000'

export default function MedicalHistory() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  const [history, setHistory] = useState<any[]>([])
  const [assessments, setAssessments] = useState<any[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ disease: '', diagnosisDate: '', medications: '', notes: '' })

  useEffect(() => {
    fetchHistory()
    fetchAssessments()
  }, [])

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API}/history/mine`, { headers })
      setHistory(res.data)
    } catch { }
  }

  const fetchAssessments = async () => {
    try {
      const res = await axios.get(`${API}/assessment/mine`, { headers })
      setAssessments(res.data)
    } catch { }
  }

  const addEntry = async () => {
    if (!form.disease) return
    try {
      await axios.post(`${API}/history/add`, form, { headers })
      setForm({ disease: '', diagnosisDate: '', medications: '', notes: '' })
      setShowAdd(false)
      fetchHistory()
    } catch { }
  }

  const removeEntry = async (id: number) => {
    try {
      await axios.delete(`${API}/history/${id}`, { headers })
      fetchHistory()
    } catch { }
  }

  const getRiskColor = (level: string) => {
    if (level === 'Critical') return 'text-red-400'
    if (level === 'High') return 'text-orange-400'
    if (level === 'Medium') return 'text-yellow-400'
    return 'text-green-400'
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
            <h1 className="text-3xl font-bold mb-2">Medical History</h1>
            <p className="text-slate-400">Your health records and past assessments</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 rounded-xl px-5 py-3 font-semibold transition">
            <Plus size={18} /> Add Record
          </button>
        </div>

        {/* Medical Records */}
        <div className="mb-10">
          <h2 className="font-semibold text-slate-300 mb-4">Conditions & Records</h2>
          {history.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center">
              <FileText className="mx-auto text-slate-600 mb-3" size={36} />
              <p className="text-slate-400">No medical records added yet</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {history.map(h => (
                <motion.div key={h.history_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold mb-1">{h.disease}</h3>
                      {h.diagnosis_date && h.diagnosis_date !== 'None' && (
                        <div className="flex items-center gap-1 text-xs text-slate-500 mb-2">
                          <Calendar size={12} /> Diagnosed: {h.diagnosis_date}
                        </div>
                      )}
                      {h.medications && (
                        <div className="flex items-center gap-1 text-sm text-slate-400 mb-1">
                          <Pill size={14} className="text-blue-400" /> {h.medications}
                        </div>
                      )}
                      {h.notes && <p className="text-sm text-slate-500 mt-2">{h.notes}</p>}
                    </div>
                    <button onClick={() => removeEntry(h.history_id)} className="text-slate-500 hover:text-red-400 transition">
                      <X size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Risk Assessment History */}
        <div>
          <h2 className="font-semibold text-slate-300 mb-4">Risk Assessment History</h2>
          {assessments.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center">
              <AlertCircle className="mx-auto text-slate-600 mb-3" size={36} />
              <p className="text-slate-400">No assessments yet</p>
              <button onClick={() => navigate('/dashboard/risk-assessment')} className="mt-3 text-blue-400 hover:text-blue-300 text-sm transition">
                Take an assessment →
              </button>
            </div>
          ) : (
            <div className="grid gap-3">
              {assessments.map((a, i) => (
                <div key={i} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <div className="font-medium">Risk Score: <span className={getRiskColor(a.risk_level)}>{a.risk_score}/100</span></div>
                    <div className="text-xs text-slate-500 mt-0.5">Symptoms: {a.symptoms.slice(0, 3).join(', ')}{a.symptoms.length > 3 ? '...' : ''}</div>
                    <div className="text-xs text-slate-500">{new Date(a.assessment_date).toLocaleDateString()}</div>
                  </div>
                  <span className={`text-sm font-medium ${getRiskColor(a.risk_level)}`}>{a.risk_level} Risk</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Record Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Add Medical Record</h2>
              <button onClick={() => setShowAdd(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Condition / Disease</label>
                <input type="text" placeholder="e.g. Asthma" value={form.disease}
                  onChange={e => setForm({ ...form, disease: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition" />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Diagnosis Date</label>
                <input type="date" value={form.diagnosisDate}
                  onChange={e => setForm({ ...form, diagnosisDate: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-blue-500 transition" />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Medications</label>
                <input type="text" placeholder="e.g. Inhaler, twice daily" value={form.medications}
                  onChange={e => setForm({ ...form, medications: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition" />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Notes</label>
                <textarea placeholder="Additional notes..." value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })} rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition resize-none" />
              </div>
              <button onClick={addEntry} disabled={!form.disease}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl py-3 font-semibold transition">
                Save Record
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}