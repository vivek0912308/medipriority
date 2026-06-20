import { useState, useEffect } from 'react'
import { Activity, User, Calendar, FileText, LogOut, AlertTriangle, Heart, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = 'http://127.0.0.1:8000'

export default function PatientDashboard() {
  const navigate = useNavigate()
  const name = localStorage.getItem('name') || 'Patient'
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  const [nextAppointment, setNextAppointment] = useState<any>(null)
  const [latestRisk, setLatestRisk] = useState<any>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [apptRes, assessRes] = await Promise.all([
          axios.get(`${API}/appointments/mine`, { headers }),
          axios.get(`${API}/assessment/mine`, { headers }),
        ])
        if (apptRes.data.length > 0) setNextAppointment(apptRes.data[0])
        if (assessRes.data.length > 0) setLatestRisk(assessRes.data[0])
      } catch { }
    }
    fetchData()
  }, [])

  const handleLogout = () => {
    localStorage.clear()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Activity className="text-blue-400" size={24} />
            <span className="font-bold text-white">MediPriority</span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600/20 rounded-full flex items-center justify-center">
              <User className="text-blue-400" size={18} />
            </div>
            <div>
              <div className="text-sm font-medium text-white">{name}</div>
              <div className="text-xs text-slate-400">Patient</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {[
            { icon: Activity, label: 'Overview', path: '/dashboard/patient' },
            { icon: Heart, label: 'Risk Assessment', path: '/dashboard/risk-assessment' },
            { icon: Calendar, label: 'Appointments', path: '/dashboard/appointments' },
            { icon: FileText, label: 'Medical History', path: '/dashboard/medical-history' },
          ].map((item, i) => (
            <button key={i} onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${i === 0 ? 'bg-blue-600/20 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">

        <div className="mb-8">
          <h1 className="text-2xl font-bold">Welcome back, {name} 👋</h1>
          <p className="text-slate-400 text-sm mt-1">Here's your health overview</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center mb-4">
              <Heart className="text-green-400" size={20} />
            </div>
            <div className={`text-2xl font-bold mb-1 ${latestRisk?.risk_level === 'Critical' ? 'text-red-400' : latestRisk?.risk_level === 'High' ? 'text-orange-400' : latestRisk?.risk_level === 'Medium' ? 'text-yellow-400' : 'text-green-400'}`}>
              {latestRisk ? latestRisk.risk_level : 'N/A'}
            </div>
            <div className="text-sm text-slate-400">Risk Score</div>
            <div className="text-xs text-slate-500 mt-1">{latestRisk ? `${latestRisk.risk_score}/100` : 'No assessment yet'}</div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4">
              <Calendar className="text-blue-400" size={20} />
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {nextAppointment ? nextAppointment.appointment_time : 'None'}
            </div>
            <div className="text-sm text-slate-400">Next Appointment</div>
            <div className="text-xs text-slate-500 mt-1">
              {nextAppointment ? `${nextAppointment.doctor_name} · ${nextAppointment.hospital_name}` : 'Book one now'}
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="w-10 h-10 bg-yellow-500/10 rounded-xl flex items-center justify-center mb-4">
              <AlertTriangle className="text-yellow-400" size={20} />
            </div>
            <div className="text-2xl font-bold text-white mb-1">0</div>
            <div className="text-sm text-slate-400">Alerts</div>
            <div className="text-xs text-slate-500 mt-1">No active alerts</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 mb-8">
          <h2 className="font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Start Risk Assessment', icon: Heart, color: 'bg-red-600/20 text-red-400 hover:bg-red-600/30', path: '/dashboard/risk-assessment' },
              { label: 'Book Appointment', icon: Calendar, color: 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30', path: '/dashboard/appointments' },
              { label: 'View Medical History', icon: FileText, color: 'bg-green-600/20 text-green-400 hover:bg-green-600/30', path: '/dashboard/medical-history' },
            ].map((a, i) => (
              <button key={i} onClick={() => navigate(a.path)} className={`${a.color} rounded-xl p-4 flex items-center gap-3 text-sm font-medium transition`}>
                <a.icon size={20} />
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Recent Activity</h2>
          {!nextAppointment && !latestRisk ? (
            <div className="flex items-center justify-center py-8 text-slate-500 text-sm">
              <Clock size={16} className="mr-2" />
              No recent activity yet
            </div>
          ) : (
            <div className="space-y-3">
              {latestRisk && (
                <div className="flex items-center gap-4 bg-slate-800/50 rounded-xl p-3">
                  <Heart size={16} className="text-red-400" />
                  <div>
                    <div className="text-sm font-medium">Risk Assessment completed</div>
                    <div className="text-xs text-slate-500">Score: {latestRisk.risk_score}/100 · {latestRisk.risk_level} Risk</div>
                  </div>
                </div>
              )}
              {nextAppointment && (
                <div className="flex items-center gap-4 bg-slate-800/50 rounded-xl p-3">
                  <Calendar size={16} className="text-blue-400" />
                  <div>
                    <div className="text-sm font-medium">Appointment booked</div>
                    <div className="text-xs text-slate-500">{nextAppointment.doctor_name} · {nextAppointment.appointment_time}</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
