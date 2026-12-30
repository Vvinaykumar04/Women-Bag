import React from "react";
function Modal({
  title,
  children,
  onClose
}) {
  React.useEffect(() => {
    const k = e => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return <div className="modal-back" onClick={e => {
    if (e.target === e.currentTarget) onClose();
  }}>
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="row between">
        <h2>
          {title}
        </h2>
        <button className="close" aria-label="Close" onClick={onClose}>×</button>
      </div>
      {children}
    </div>
  </div>;
}
export { Modal };
