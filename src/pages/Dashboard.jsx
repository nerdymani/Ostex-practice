import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useCaseHistory } from '../hooks/useCaseHistory'
import { useLanguage } from '../hooks/useLanguage'
import CaseHistory from '../components/shared/CaseHistory'
import Button from '../components/ui/Button'
import { StethoscopeIcon, PillIcon, ActivityIcon, AlertTriangleIcon, HeartPulseIcon } from '../components/ui/Icons'

function MetricCard({ label, value, icon: Icon, color = 'primary', sub }) {
  const bg = { primary: 'bg-primary-light text-primary', green: 'bg-green-50 text-green-600', red: 'bg-red-50 text-red-600', amber: 'bg-amber-50 text-amber-600' }
  return (
    <div className="metric-card">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg[color] || bg.primary}`}>
          <Icon size={20} />
        </div>
        {sub && <span className="text-xs text-gray-400">{sub}</span>}
      </div>
      <div className="text-3xl font-black text-navy mb-1">{value ?? 0}</div>
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</div>
    </div>
  )
}

export default function Dashboard() {
  const { cases, stats } = useCaseHistory()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const chartData = useMemo(() => {
    const clinicalCount = cases.filter(c => c.type === 'clinical').length
    const pharmacyCount = cases.filter(c => c.type === 'pharmacy').length
    return [
      { name: 'Clinical', value: clinicalCount || 0, color: '#1B2A6B' },
      { name: 'Pharmacy', value: pharmacyCount || 0, color: '#F47920' },
    ]
  }, [cases])

  const todayCases = useMemo(() => {
    const today = new Date().toDateString()
    return cases.filter(c => new Date(c.timestamp).toDateString() === today)
  }, [cases])

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-black text-navy">{t('dash.welcome')}</h1>
        <p className="text-gray-500 text-sm mt-1">{t('dash.subtitle')}</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard label={t('dash.casesAnalysed')} value={stats.casesAnalysed} icon={StethoscopeIcon} color="primary" sub={t('dash.today')} />
        <MetricCard label={t('dash.interactions')} value={stats.interactionsFlagged} icon={ActivityIcon} color="amber" />
        <MetricCard label={t('dash.redFlags')} value={stats.redFlagsCaught} icon={AlertTriangleIcon} color="red" />
        <MetricCard label={t('dash.prescriptions')} value={stats.prescriptionsChecked} icon={PillIcon} color="green" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
        {/* Recent Cases */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-navy-100 p-6 shadow-card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-navy">{t('dash.recentCases')}</h2>
            {cases.length > 0 && (
              <button onClick={() => navigate('/library')} className="text-xs font-bold text-primary hover:text-primary-dark">
                View all →
              </button>
            )}
          </div>
          <CaseHistory cases={cases} compact />
        </div>

        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-navy-100 p-6 shadow-card">
          <h2 className="font-bold text-navy mb-4">{t('dash.weeklyBreakdown')}</h2>
          {cases.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip formatter={(val, name) => [val, name]} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <div className="text-3xl mb-2">📊</div>
                <p className="text-sm">Chart will appear after first case</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-navy-100 p-6 shadow-card mb-6">
        <h2 className="font-bold text-navy mb-4">{t('dash.quickActions')}</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" size="lg" onClick={() => navigate('/clinical')}>
            <StethoscopeIcon size={18} /> {t('dash.newClinical')}
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/pharmacy')}>
            <PillIcon size={18} /> {t('dash.checkPrescription')}
          </Button>
        </div>
      </div>

      {/* Disclaimer banner */}
      <div className="border-l-4 border-primary bg-primary-50 rounded-r-2xl p-5">
        <div className="flex items-start gap-3">
          <HeartPulseIcon size={20} className="text-primary flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-navy text-sm mb-1">{t('dash.disclaimerTitle')}</div>
            <p className="text-xs text-gray-600 leading-relaxed">{t('dash.disclaimer')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
