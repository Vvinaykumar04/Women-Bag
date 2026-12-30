import { adminApi } from '../../../../shared/services/adminApi.js';
import { Notice } from "../../../../shared/ui.jsx";
import React, { useState } from "react";
function MatrixMasterAdd({
  type,
  masters,
  onMasters
}) {
  const [open, setOpen] = useState(false),
    [name, setName] = useState(''),
    [extra, setExtra] = useState(type === 'color' ? '#8d6651' : ''),
    [err, setErr] = useState(''),
    [busy, setBusy] = useState(false);
  async function add() {
    setErr('');
    if (!name.trim()) {
      setErr('Enter a name.');
      return;
    }
    setBusy(true);
    try {
      const m = await adminApi.optionMasters({
        method: 'POST',
        body: {
          type,
          name: name.trim(),
          ...(type === 'color' ? {
            hex: extra
          } : {
            dimensions: extra
          })
        }
      });
      onMasters(m);
      setName('');
      setOpen(false);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <div className="matrix-master-add">
    <button type="button" className="text-btn" onClick={() => setOpen(!open)}>
      {open ? 'Cancel' : '＋ Add New ' + (type === 'color' ? 'Color' : 'Size')}
    </button>
    {open && <div className="matrix-master-form">
      <input
        aria-label={'New ' + type + ' name'}
        placeholder={type === 'color' ? 'e.g. Teal' : 'e.g. XXL'}
        value={name}
        onChange={e => setName(e.target.value)}
      />
      {type === 'color' ? <input
        aria-label="New color swatch"
        type="color"
        value={extra}
        onChange={e => setExtra(e.target.value)}
      /> : <input
        aria-label="Size dimensions"
        placeholder="Dimensions (optional)"
        value={extra}
        onChange={e => setExtra(e.target.value)}
      />}
      <button
        type="button"
        className="btn secondary sm"
        disabled={busy}
        onClick={add}
      >Save Option</button>
      <Notice message={err} />
    </div>}
  </div>;
}
export { MatrixMasterAdd };
