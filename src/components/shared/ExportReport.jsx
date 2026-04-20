import Button from '../ui/Button'
import { PrinterIcon, DownloadIcon } from '../ui/Icons'

export default function ExportReport({ printTargetId, filename }) {
  const handlePrint = () => window.print()

  const handlePDF = async () => {
    const { exportCasePDF } = await import('../../utils/exportPDF')
    await exportCasePDF(printTargetId || 'print-area', filename || 'ostex-dawa-report')
  }

  return (
    <div className="flex gap-2 no-print">
      <Button variant="white" size="sm" onClick={handlePrint}>
        <PrinterIcon size={15} />
        Print
      </Button>
      <Button variant="white" size="sm" onClick={handlePDF}>
        <DownloadIcon size={15} />
        PDF
      </Button>
    </div>
  )
}
