import { useState } from 'react';

export default function CopyLinkButton({ eventId }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    const link = `${window.location.origin}/events/${eventId}`;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return <button type="button" className="secondary-button" onClick={copyLink}>{copied ? 'Link copied' : 'Copy link'}</button>;
}
