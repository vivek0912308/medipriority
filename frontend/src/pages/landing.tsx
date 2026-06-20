import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Activity, AlertTriangle, Users, Building2, Clock, Shield, Brain, Calendar } from 'lucide-react'

const stats = [
  { label: 'Patients Assessed Today', value: 1284, suffix: '', icon: Users },
  { label: 'Critical Cases Detected', value: 47, suffix: '', icon: AlertTriangle },
  { label: 'Wait Time Reduced', value: 68, suffix: '%', icon: Clock },
  { label: 'Hospitals Connected', value: 12, suffix: '', icon: Building2 },
]

const features = [
  { icon: Brain, title: 'AI Risk Prediction', desc: 'Instantly assess patient risk using vitals, symptoms, and medical history.' },
  { icon: Activity, title: 'Patient Prioritization', desc: 'Replace manual triage with intelligent priority queues based on risk scores.' },
  { icon: Calendar, title: 'Smart Appointment Booking', desc: 'Auto-schedule appointments based on urgency and doctor availability.' },
  { icon: Shield, title: 'Emergency Alerts', desc: 'Instant alerts for critical patients to doctors and emergency departments.' },
  { icon: Building2, title: 'Multi-Hospital Load Balancing', desc: 'Redirect patients to nearby hospitals when capacity is reached.' },
  { icon: Users, title: 'Doctor Recommendation', desc: 'Match patients to the right specialist based on symptoms automatically.' },
]

const steps = [
  { step: '01', title: 'Submit Symptoms', desc: 'Patient enters vitals and symptoms' },
  { step: '02', title: 'AI Assessment', desc: 'ML model calculates risk score' },
  { step: '03', title: 'Priority Assignment', desc: 'Patient gets priority level' },
  { step: '04', title: 'Doctor Match', desc: 'Right specialist is recommended' },
  { step: '05', title: 'Appointment', desc: 'Slot booked based on urgency' },
]

function AnimatedCounter({ value, suffix }: { value: number, suffix: string }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let start = 0
    const duration = 2000
    const step = Math.ceil(value / (duration / 16))
    const timer = setInterval(() => {
      start += step
      if (start >= value) {
        setCount(value)
        clearInterval(timer)
      } else {
        setCount(start)
      }
    }, 16)
    return () => clearInterval(timer)
  }, [value])

  return <span>{count.toLocaleString()}{suffix}</span>
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="text-blue-400" size={28} />
            <span className="text-xl font-bold text-white">MediPriority</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-slate-400 text-sm">
            <a href="#stats" className="hover:text-white transition">Analytics</a>
            <a href="#how" className="hover:text-white transition">How It Works</a>
            <a href="#features" className="hover:text-white transition">Features</a>
          </div>
          <div className="flex gap-3">
            <button onClick={() => window.location.href = '/login'} className="px-4 py-2 text-sm text-slate-300 hover:text-white transition">Login</button>
            <button onClick={() => window.location.href = '/register'} className="px-6 py-2 text-sm bg-blue-600 hover:bg-blue-500 rounded-lg transition">Get Started</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/40 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 bg-blue-950/60 border border-blue-800/50 rounded-full px-4 py-1.5 text-blue-400 text-sm mb-6">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                AI-Powered Healthcare Platform
              </div>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
                Intelligent Healthcare
                <span className="text-blue-400"> Risk Assessment</span> &
                <span className="text-blue-400"> Patient Prioritization</span>
              </h1>
              <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                Reducing treatment delays by intelligently identifying critical patients,
                optimizing hospital resources, and ensuring faster access to care.
              </p>
              <div className="flex gap-4">
                <button onClick={() => window.location.href = '/register'} className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition">
                  Get Started
                </button>
                <button onClick={() => window.location.href = '/login'} className="px-6 py-3 border border-slate-700 hover:border-slate-500 rounded-xl font-semibold transition">
                  Book Appointment
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative h-80 hidden md:block"
            >
              <div className="absolute top-0 right-0 w-72 bg-slate-900/80 backdrop-blur border border-slate-700 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-slate-400">Risk Assessment</span>
                  <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">Critical</span>
                </div>
                <div className="text-4xl font-bold text-red-400 mb-1">87<span className="text-xl">/100</span></div>
                <div className="text-xs text-slate-500">Immediate attention required</div>
                <div className="mt-3 h-2 bg-slate-800 rounded-full">
                  <div className="h-2 bg-red-500 rounded-full w-[87%]" />
                </div>
              </div>

              <div className="absolute bottom-0 left-0 w-64 bg-slate-900/80 backdrop-blur border border-slate-700 rounded-2xl p-4">
                <div className="text-sm text-slate-400 mb-2">Patient Queue</div>
                {['Critical — Raj K.', 'High — Priya M.', 'Medium — Arjun S.'].map((p, i) => (
                  <div key={i} className="flex items-center gap-2 py-1">
                    <span className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-red-400' : i === 1 ? 'bg-orange-400' : 'bg-yellow-400'}`} />
                    <span className="text-xs text-slate-300">{p}</span>
                  </div>
                ))}
              </div>

              <div className="absolute top-24 left-8 w-48 bg-blue-600/20 backdrop-blur border border-blue-700/50 rounded-2xl p-4">
                <div className="text-xs text-blue-400 mb-1">Beds Available</div>
                <div className="text-2xl font-bold text-white">24<span className="text-sm text-slate-400">/60</span></div>
                <div className="text-xs text-slate-400 mt-1">3 ICU beds free</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Analytics Section */}
      <section id="stats" className="py-16 px-6 border-y border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Live Healthcare Analytics</h2>
            <p className="text-slate-400">Real-time metrics across the hospital network</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 text-center"
              >
                <s.icon className="mx-auto text-blue-400 mb-3" size={24} />
                <div className="text-3xl font-bold text-white mb-1">
                  <AnimatedCounter value={s.value} suffix={s.suffix} />
                </div>
                <div className="text-sm text-slate-400">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">How It Works</h2>
            <p className="text-slate-400">From symptoms to treatment in minutes</p>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {steps.map((s, i) => (
              <div key={i} className="flex md:flex-col items-center gap-4 md:gap-2 flex-1">
                <div className="w-12 h-12 rounded-full bg-blue-600/20 border border-blue-700/50 flex items-center justify-center text-blue-400 font-bold text-sm shrink-0">
                  {s.step}
                </div>
                <div className="md:text-center">
                  <div className="font-semibold text-white text-sm">{s.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">AI-Powered Features</h2>
            <p className="text-slate-400">Everything hospitals need to deliver faster, smarter care</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-slate-900/60 border border-slate-800 hover:border-blue-700/50 rounded-2xl p-6 transition group"
              >
                <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600/30 transition">
                  <f.icon className="text-blue-400" size={20} />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-slate-800 text-center text-slate-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Activity className="text-blue-400" size={18} />
          <span className="text-white font-semibold">MediPriority</span>
        </div>
        © 2024 MediPriority. AI-Powered Healthcare Platform.
      </footer>

    </div>
  )
}