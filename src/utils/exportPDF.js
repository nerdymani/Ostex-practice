export async function exportCasePDF(elementId, filename = 'ostex-dawa-report') {
  const { default: html2canvas } = await import('html2canvas')
  const { jsPDF } = await import('jspdf')

  const element = document.getElementById(elementId)
  if (!element) return

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  })

  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const pdfWidth = pdf.internal.pageSize.getWidth()
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width

  let yOffset = 0
  const pageHeight = pdf.internal.pageSize.getHeight()

  while (yOffset < pdfHeight) {
    if (yOffset > 0) pdf.addPage()
    pdf.addImage(imgData, 'PNG', 0, -yOffset, pdfWidth, pdfHeight)
    yOffset += pageHeight
  }

  pdf.save(`${filename}-${new Date().toISOString().split('T')[0]}.pdf`)
}
