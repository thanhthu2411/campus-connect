import { useState } from 'react';

export default function CopyLinkButton({ eventId }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  async function copyLink() {
    try {
      const link = `${window.location.origin}/events/${eventId}`;
      await navigator.clipboard.writeText(link);
      setError(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(true);
    }
  }

  return <button type="button" className="secondary-button" onClick={copyLink} title={error ? 'Copying is unavailable in this browser' : undefined}>{error ? 'Copy unavailable' : copied ? 'Link copied' : 'Copy link'}</button>;
}
