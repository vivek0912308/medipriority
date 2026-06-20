import { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, Heart, AlertTriangle, ChevronRight, RotateCcw, Thermometer, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const symptomOptions = [
  { category: 'Head & Neurological', symptoms: ['Headache', 'Dizziness', 'Fainting', 'Confusion', 'Blurred Vision'] },
  { category: 'Chest & Heart', symptoms: ['Chest Pain', 'Palpitations', 'Shortness of Breath', 'Irregular Heartbeat'] },
  { category: 'Stomach & Digestion', symptoms: ['Abdominal Pain', 'Nausea', 'Vomiting', 'Diarrhea', 'Loss of Appetite'] },
  { category: 'Respiratory', symptoms: ['Cough', 'Wheezing', 'Breathlessness', 'Sore Throat', 'Runny Nose'] },
  { category: 'General', symptoms: ['Fever', 'Fatigue', 'Body Pain', 'Chills', 'Sweating', 'Weakness'] },
]

const conditionOptions = [
  'Diabetes', 'Hypertension', 'Asthma', 'Heart Disease',
  'Kidney Disease', 'Cancer', 'Thyroid Issues', 'Arthritis', 'None'
]

function getRiskLevel(score: number) {
  if (score <= 25) return { level: 'Low', color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', bar: 'bg-green-500' }
  if (score <= 50) return { level: 'Medium', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', bar: 'bg-yellow-500' }
  if (score <= 75) return { level: 'High', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', bar: 'bg-orange-500' }
  return { level: 'Critical', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', bar: 'bg-red-500' }
}

function calculateRiskScore(form: any): number {
  let score = 0
  const age = parseInt(form.age)
  const temp = parseFloat(form.temperature)
  const bmi = form.weight && form.height ? parseFloat(form.weight) / ((parseFloat(form.height) / 100) ** 2) : 0

  // Age risk
  if (age > 70) score += 20
  else if (age > 60) score += 15
  else if (age > 50) score += 10
  else if (age > 40) score += 5

  // Temperature
  if (temp > 40) score += 20
  else if (temp > 39) score += 15
  else if (temp > 38) score += 8
  else if (temp > 37.5) score += 4

  // BMI
  if (bmi > 35) score += 10
  else if (bmi > 30) score += 7
  else if (bmi > 25) score += 3

  // Symptoms
  const highRisk = ['Chest Pain', 'Shortness of Breath', 'Fainting', 'Confusion', 'Irregular Heartbeat', 'Breathlessness', 'Palpitations']
  const medRisk = ['Headache', 'Dizziness', 'Abdominal Pain', 'Vomiting', 'Wheezing']
  form.symptoms.forEach((s: string) => {
    if (highRisk.includes(s)) score += 12
    else if (medRisk.includes(s)) score += 7
    else score += 4
  })

  // Conditions
  const highRiskConditions = ['Heart Disease', 'Cancer', 'Kidney Disease']
  form.existing_conditions.forEach((c: string) => {
    if (c === 'None') return
    if (highRiskConditions.includes(c)) score += 12
    else score += 6
  })

  return Math.min(Math.round(score), 100)
}

export default function RiskAssessment() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [result, setResult] = useState<null | { score: number, level: string }>(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    age: '',
    gender: '',
    weight: '',
    height: '',
    temperature: '',
    symptoms: [] as string[],
    existing_conditions: [] as string[]
  })

  const toggleItem = (list: 'symptoms' | 'existing_conditions', item: string) => {
    setForm(prev => ({
      ...prev,
      [list]: prev[list].includes(item)
        ? prev[list].filter(i => i !== item)
        : [...prev[list], item]
    }))
  }

  const handleSubmit = async () => {
    setLoading(true)
    const score = calculateRiskScore(form)
    const risk = getRiskLevel(score)

    try {
      const token = localStorage.getItem('token')
      await axios.post('http://127.0.0.1:8000/assessment/submit', {
        heart_rate: 75,
        blood_pressure: '120/80',
        spo2: 98,
        temperature: parseFloat(form.temperature) || 37,
        respiratory_rate: 16,
        symptoms: form.symptoms,
        existing_conditions: form.existing_conditions.filter(c => c !== 'None'),
        risk_score: score,
        risk_level: risk.level
      }, { headers: { Authorization: `Bearer ${token}` } })
    } catch {
      // continue even if save fails
    }

    setResult({ score, level: risk.level })
    setLoading(false)
  }

  const risk = result ? getRiskLevel(result.score) : null

  const reset = () => {
    setResult(null)
    setStep(1)
    setForm({ age: '', gender: '', weight: '', height: '', temperature: '', symptoms: [], existing_conditions: [] })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="text-blue-400" size={24} />
            <span className="font-bold">MediPriority</span>
          </div>
          <button onClick={() => navigate('/dashboard/patient')} className="text-sm text-slate-400 hover:text-white transition">
            ← Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-4 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">AI Risk Assessment</h1>
          <p className="text-slate-400">Answer a few simple questions to get your health risk score</p>
        </div>

        {!result ? (
          <>
            {/* Progress */}
            <div className="flex items-center justify-center gap-2 mb-8">
              {[1, 2, 3].map(s => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition ${step >= s ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'}`}>
                    {s}
                  </div>
                  {s < 3 && <div className={`w-16 h-px ${step > s ? 'bg-blue-600' : 'bg-slate-700'}`} />}
                </div>
              ))}
            </div>

            {/* Step 1 — Basic Info */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8">
                <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
                  <User className="text-blue-400" size={20} />
                  Basic Information
                </h2>
                <p className="text-sm text-slate-400 mb-6">Tell us about yourself so we can assess your risk accurately.</p>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Age</label>
                    <input
                      type="number"
                      placeholder="e.g. 35"
                      value={form.age}
                      onChange={e => setForm({ ...form, age: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Gender</label>
                    <select
                      value={form.gender}
                      onChange={e => setForm({ ...form, gender: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                    >
                      <option value="">Select gender</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Weight (kg)</label>
                    <input
                      type="number"
                      placeholder="e.g. 70"
                      value={form.weight}
                      onChange={e => setForm({ ...form, weight: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Height (cm)</label>
                    <input
                      type="number"
                      placeholder="e.g. 170"
                      value={form.height}
                      onChange={e => setForm({ ...form, height: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm text-slate-400 mb-2 block">Temperature (°C) — Optional</label>
                    <div className="relative">
                      <Thermometer className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                      <input
                        type="number"
                        placeholder="e.g. 37.2 — leave blank if unknown"
                        value={form.temperature}
                        onChange={e => setForm({ ...form, temperature: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                      />
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setStep(2)}
                  disabled={!form.age || !form.gender}
                  className="mt-8 w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl py-3 font-semibold flex items-center justify-center gap-2 transition"
                >
                  Next <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* Step 2 — Symptoms */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8">
                <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
                  <AlertTriangle className="text-yellow-400" size={20} />
                  Current Symptoms
                </h2>
                <p className="text-sm text-slate-400 mb-6">Select all symptoms you are currently experiencing.</p>
                <div className="space-y-5">
                  {symptomOptions.map(cat => (
                    <div key={cat.category}>
                      <div className="text-xs text-slate-500 font-medium uppercase mb-2">{cat.category}</div>
                      <div className="flex flex-wrap gap-2">
                        {cat.symptoms.map(s => (
                          <button
                            key={s}
                            onClick={() => toggleItem('symptoms', s)}
                            className={`py-2 px-4 rounded-xl text-sm font-medium transition ${
                              form.symptoms.includes(s)
                                ? 'bg-blue-600 text-white border border-blue-500'
                                : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-500'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 mt-8">
                  <button onClick={() => setStep(1)} className="flex-1 border border-slate-700 hover:border-slate-500 rounded-xl py-3 font-semibold transition">Back</button>
                  <button onClick={() => setStep(3)} className="flex-1 bg-blue-600 hover:bg-blue-500 rounded-xl py-3 font-semibold flex items-center justify-center gap-2 transition">
                    Next <ChevronRight size={18} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3 — Medical History */}
            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8">
                <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
                  <Heart className="text-red-400" size={20} />
                  Existing Medical Conditions
                </h2>
                <p className="text-sm text-slate-400 mb-6">Select any conditions you have been diagnosed with. Select "None" if you have no existing conditions.</p>
                <div className="grid grid-cols-3 gap-3 mb-8">
                  {conditionOptions.map(c => (
                    <button
                      key={c}
                      onClick={() => toggleItem('existing_conditions', c)}
                      className={`py-3 px-4 rounded-xl text-sm font-medium transition ${
                        form.existing_conditions.includes(c)
                          ? 'bg-blue-600 text-white border border-blue-500'
                          : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(2)} className="flex-1 border border-slate-700 hover:border-slate-500 rounded-xl py-3 font-semibold transition">Back</button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl py-3 font-semibold transition"
                  >
                    {loading ? 'Analyzing...' : 'Get Risk Assessment'}
                  </button>
                </div>
              </motion.div>
            )}
          </>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <div className={`inline-block ${risk!.bg} ${risk!.border} border rounded-3xl p-10 mb-6`}>
              <div className="text-sm text-slate-400 mb-2">Your Risk Score</div>
              <div className={`text-8xl font-bold ${risk!.color} mb-2`}>{result.score}</div>
              <div className="text-slate-400 text-sm">out of 100</div>
              <div className={`mt-4 inline-block px-4 py-1.5 rounded-full text-sm font-semibold ${risk!.bg} ${risk!.color} border ${risk!.border}`}>
                {result.level} Risk
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 mb-6 text-left">
              <div className="flex justify-between text-sm text-slate-400 mb-2">
                <span>Risk Level</span>
                <span>{result.score}/100</span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.score}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className={`h-3 ${risk!.bar} rounded-full`}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-2">
                <span>Low</span><span>Medium</span><span>High</span><span>Critical</span>
              </div>
            </div>

            <div className={`${risk!.bg} border ${risk!.border} rounded-2xl p-6 mb-6 text-left`}>
              <h3 className={`font-semibold ${risk!.color} mb-2`}>Recommendation</h3>
              <p className="text-slate-300 text-sm">
                {result.level === 'Low' && 'Your health indicators look stable. Maintain a healthy lifestyle and schedule a routine checkup annually.'}
                {result.level === 'Medium' && 'Some risk factors detected. We recommend consulting a doctor within the next few days.'}
                {result.level === 'High' && 'Multiple risk factors detected. Please book an appointment as soon as possible.'}
                {result.level === 'Critical' && '🚨 Critical risk detected. Please seek immediate medical attention. An emergency consultation is strongly recommended.'}
              </p>
            </div>

            <div className="flex gap-4 justify-center">
              <button onClick={reset} className="flex items-center gap-2 px-6 py-3 border border-slate-700 hover:border-slate-500 rounded-xl font-semibold transition">
                <RotateCcw size={16} /> Reassess
              </button>
              <button onClick={() => navigate('/dashboard/appointments')} className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition">
                Book Appointment
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}