import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts'

export default function RiskGauge({ score = 0, size = 160 }) {
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#F59E0B' : score >= 40 ? '#F47920' : '#DC2626'
  const data = [{ value: score, fill: color }]

  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%" cy="50%"
          innerRadius="62%" outerRadius="88%"
          data={data}
          startAngle={180} endAngle={0}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar dataKey="value" cornerRadius={6} background={{ fill: '#EEF1F8' }} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div style={{ position: 'absolute', top: '42%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
        <div style={{ fontSize: size * 0.2, fontWeight: 900, color, lineHeight: 1 }}>{score}</div>
        <div style={{ fontSize: size * 0.09, color: '#9CA3AF', marginTop: 2 }}>/100</div>
      </div>
    </div>
  )
}
