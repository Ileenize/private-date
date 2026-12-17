import { Check } from 'lucide-react';

export default function Toast({ message }) {
  return (
    <div className={`toast ${message ? 'is-visible' : ''}`} role="status" aria-live="polite">
      {message && (
        <>
          <Check size={18} />
          {message}
        </>
      )}
    </div>
  );
}
