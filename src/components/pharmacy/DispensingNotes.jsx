export default function DispensingNotes({ notes = [] }) {
  if (!notes.length) return null
  return (
    <div className="space-y-2">
      {notes.map((n, i) => (
        <div key={i} className="bg-blue-50 border-l-4 border-blue-400 rounded-r-xl p-4">
          {n.drug && <div className="text-blue-800 font-bold text-xs uppercase mb-1">{n.drug}</div>}
          <p className="text-blue-900 text-sm leading-relaxed">{n.note}</p>
          {n.counselling && (
            <div className="mt-2 text-xs text-blue-700 bg-blue-100 rounded-lg px-3 py-2">
              🗣 Counselling: {n.counselling}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
