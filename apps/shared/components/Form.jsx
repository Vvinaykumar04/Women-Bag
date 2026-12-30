import React from "react";
function Field({
  label,
  children,
  ...props
}) {
  return <label className="field">
    {label}
    {children || <input {...props} />}
  </label>;
}
function Notice({
  message
}) {
  return message ? <p role="alert" className="react-notice">
    {message}
  </p> : null;
}
export { Field, Notice };
