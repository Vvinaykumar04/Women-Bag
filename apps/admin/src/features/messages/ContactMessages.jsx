import { adminApi } from '../../../../shared/services/adminApi.js';
import { Modal, Notice } from "../../../../shared/ui.jsx";
import React, { useEffect, useState } from "react";
import { Status } from "../../components/Status.jsx";
import { Table } from "../../components/Table.jsx";
function ContactMessages() {
  const [list, setList] = useState([]),
    [selected, setSelected] = useState(null),
    [err, setErr] = useState(''),
    [busy, setBusy] = useState(false);
  async function load() {
    try {
      setList(await adminApi.messages());
      setErr('');
    } catch (e) {
      setErr(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function mark() {
    if (!selected) return;
    setBusy(true);
    try {
      await adminApi.message(selected.id, {
        method: 'PATCH',
        body: {
          status: 'read'
        }
      });
      setSelected({
        ...selected,
        status: 'read'
      });
      await load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <>
    <Notice message={err} />
    <Table
      title="Contact Enquiries"
      headers={['Received', 'Name', 'Email', 'Subject', 'Status', 'Action']}
      records={list}
      searchText={m => m.name + ' ' + m.email + ' ' + m.subject}
      row={m => <>
        <td>
          {new Date(m.createdAt).toLocaleString('en-IN')}
        </td>
        <td>
          {m.name}
        </td>
        <td>
          {m.email}
        </td>
        <td>
          <strong>
            {m.subject}
          </strong>
        </td>
        <td>
          <Status s={m.status === 'read' ? 'Read' : 'Unread'} />
        </td>
        <td>
          <button className="btn secondary sm" onClick={() => setSelected(m)}>View Message</button>
        </td>
      </>}
    />
    {selected && <Modal title={selected.subject} onClose={() => setSelected(null)}>
      <div className="stack">
        <div>
          <strong>
            {selected.name}
          </strong>
          <br />
          <small>
            {selected.email}
            {selected.phone ? ' · ' + selected.phone : ''}
          </small>
        </div>
        <small>
          {new Date(selected.createdAt).toLocaleString('en-IN')}
        </small>
        <div className="message-view">
          {selected.message}
        </div>
        {selected.status !== 'read' && <button className="btn" disabled={busy} onClick={mark}>Mark As Read</button>}
      </div>
    </Modal>}
  </>;
}
export { ContactMessages };
