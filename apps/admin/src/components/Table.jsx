import React, { useEffect, useState } from "react";
function Table({
  title,
  headers,
  records,
  row,
  searchText
}) {
  const [q, setQ] = useState(''),
    [page, setPage] = useState(0),
    [limit, setLimit] = useState(10);
  useEffect(() => setPage(0), [q, limit, title]);
  let filtered = records.filter(x => String(searchText?.(x) || JSON.stringify(x)).toLowerCase().includes(q.toLowerCase())),
    max = Math.max(0, Math.ceil(filtered.length / limit) - 1),
    p = Math.min(page, max);
  return <section className="panel">
    <div className="panel-head">
      <div>
        <h3>
          {title}
        </h3>
        <small>
          {filtered.length} records</small>
      </div>
      <div className="table-tools">
        <input
          aria-label="Search records"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search Records"
        />
        <select value={limit} onChange={e => setLimit(Number(e.target.value))}>
          <option value={10}>10 / Page</option>
          <option value={25}>25 / Page</option>
          <option value={50}>50 / Page</option>
        </select>
      </div>
    </div>
    <div className="table-scroll-hint">Swipe horizontally to view all columns</div>
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {headers.map(h => <th key={h}>
              {h}
            </th>)}
          </tr>
        </thead>
        <tbody>
          {filtered.slice(p * limit, (p + 1) * limit).map((x, i) => <tr key={x.id ?? i}>
            {row(x)}
          </tr>)}
          {!filtered.length && <tr>
            <td colSpan={headers.length} style={{
              textAlign: 'center',
              padding: 34
            }}>No matching records.</td>
          </tr>}
        </tbody>
      </table>
    </div>
    <div className="table-foot">
              <span>
              {filtered.length ? p * limit + 1 : 0}–{Math.min(filtered.length, (p + 1) * limit)} of {filtered.length}
            </span>
              <div className="row">
              <button disabled={p === 0} onClick={() => setPage(p - 1)}>‹</button>
              <strong>
              {p + 1}
            </strong>
              <button disabled={p >= max} onClick={() => setPage(p + 1)}>›</button>
            </div>
            </div>
  </section>;
}
export { Table };
