import React from "react";
function Status({
  s
}) {
  let a = String(s || '').toLowerCase();
  return <span className={'status ' + (/inactive|cancelled|out of stock|failed/.test(a) ? 'cancelled' : /pending|processing|low stock|pay on delivery|sandbox/.test(a) ? 'pending' : a === 'shipped' ? 'shipped' : '')}>
    {s}
  </span>;
}
export { Status };
