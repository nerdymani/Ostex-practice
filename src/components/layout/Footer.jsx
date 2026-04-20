export default function Footer() {
  return (
    <footer className="mt-12 py-6 px-6 border-t border-navy-100 text-center print-only">
      <div className="print-header">
        <div>
          <span className="text-primary font-black text-xl tracking-widest">OSTEX</span>
          <span className="text-navy font-bold text-xl ml-1">DAWA</span>
        </div>
        <div className="text-right text-xs text-gray-500">
          <div>Clinical Decision Support</div>
          <div>Generated: {new Date().toLocaleString()}</div>
        </div>
      </div>
      <p className="text-xs text-gray-400 max-w-2xl mx-auto leading-relaxed">
        <span className="font-semibold text-navy">Disclaimer:</span> Ostex Dawa is a clinical decision support tool only.
        All information provided is for educational and support purposes. Final clinical responsibility and patient management
        decisions rest entirely with the qualified healthcare professional. Always apply clinical judgement.
      </p>
      <p className="text-xs text-gray-400 mt-2">
        Powered by <span className="text-primary font-semibold">Ostex Global Technologies</span> — ostexs.com | Ostex Dawa v1.0
      </p>
    </footer>
  )
}
