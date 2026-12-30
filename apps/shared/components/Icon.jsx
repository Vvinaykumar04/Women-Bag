import React from "react";
import paths from "../icons.js";
function Icon({
  name
}) {
  return <svg
    className="icon"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    dangerouslySetInnerHTML={{
    __html: paths[name] || paths.box
  }}
  />;
}
export { Icon };
