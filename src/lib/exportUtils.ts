export async function exportLeadsToExcel(leads: any[]): Promise<void> {
  const XLSX = await import('xlsx');
  
  const data = leads.map((lead) => ({
    'Lead Name': lead.name,
    'Email': lead.email,
    'Phone': lead.phone,
    'Property Interest': lead.propertyInterest,
    'Budget (PKR)': lead.budget,
    'Status': lead.status,
    'Priority': lead.score,
    'Source': lead.source,
    'Assigned To': (lead.assignedTo as any)?.name || 'Unassigned',
    'Created At': new Date(lead.createdAt).toLocaleDateString(),
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Leads');

  XLSX.writeFile(wb, `leads_export_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export async function exportLeadsToPDF(leads: any[]): Promise<void> {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF();
  
  doc.setFontSize(18);
  doc.text('Property CRM - Leads Report', 14, 22);

  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

  const tableData = leads.map((lead) => [
    lead.name,
    lead.email,
    lead.phone,
    lead.propertyInterest,
    `PKR ${lead.budget.toLocaleString()}`,
    lead.status,
    lead.score,
    (lead.assignedTo as any)?.name || 'Unassigned',
  ]);

  autoTable(doc, {
    head: [['Name', 'Email', 'Phone', 'Property', 'Budget', 'Status', 'Priority', 'Agent']],
    body: tableData,
    startY: 35,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [37, 99, 235] },
  });

  doc.save(`leads_report_${new Date().toISOString().split('T')[0]}.pdf`);
}