const money = n => '₹' + (Number(n || 0) / 100).toLocaleString('en-IN', {
  maximumFractionDigits: 2
});
const cap = s => String(s || '').replaceAll('_', ' ').replace(/\b\w/g, x => x.toUpperCase());
export { cap, money };
