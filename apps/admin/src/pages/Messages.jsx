import { ContactMessages } from "../features/messages/ContactMessages.jsx";
import React from "react";
function messagesPage(state) {
  const {} = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Contact Messages';
  subtitle = 'Review messages submitted through the Contact Us form.';
  content = <ContactMessages />;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { messagesPage };
