function exportCsv(orders) {
  const escape = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const csv = ['Reference,Status,Amount_Paise,Payment', ...orders.map(o => [o.reference, o.status, o.totalPaise, o.paymentStatus].map(escape).join(','))].join('\n');
  let url = URL.createObjectURL(new Blob([csv], {
      type: 'text/csv'
    })),
    a = document.createElement('a');
  a.href = url;
  a.download = 'women-orders.csv';
  a.click();
  URL.revokeObjectURL(url);
}
export { exportCsv };
