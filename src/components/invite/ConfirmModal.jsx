import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Heart, LoaderCircle } from 'lucide-react';
import DeclineButton from './DeclineButton';
import InviteDetails from '../summary/InviteDetails';

export default function ConfirmModal({ invite, onConfirm, onEdit, busy, error }) {
  const [attempts, setAttempts] = useState(0);
  const dialogRef = useRef(null),
    acceptRef = useRef(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    acceptRef.current?.focus();
    function trap(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        return;
      }
      if (event.key !== 'Tab') return;
      const elements = [
        ...dialogRef.current.querySelectorAll('button:not(:disabled), [href], [tabindex="0"]'),
      ];
      const first = elements[0],
        last = elements.at(-1);
      if (!first) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }
      if (
        event.shiftKey &&
        (document.activeElement === first || !elements.includes(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || !elements.includes(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', trap);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', trap);
      previousFocus?.focus();
    };
  }, []);
  return createPortal(
    <div className="modal-backdrop">
      <section
        className="confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-description"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="modal-heart">
          <Heart size={29} />
        </div>
        <p className="eyebrow center">ONE LAST LITTLE QUESTION</p>
        <h2 id="confirm-title">ตกลงตามนี้เลยไหม?</h2>
        <p id="confirm-description" className="muted">
          เราจะเก็บวันนี้ไว้รอเจอเธอ ♡
        </p>
        <InviteDetails invite={invite} />
        {error && (
          <div className="notice error" role="alert">
            {error}
            <button className="text-button" onClick={onEdit} disabled={busy}>
              กลับไปแก้ไขข้อมูล
            </button>
          </div>
        )}
        <button
          className="button primary w-full"
          ref={acceptRef}
          disabled={busy}
          onClick={() => onConfirm({ ...invite, a: attempts })}
        >
          {busy ? (
            <>
              <LoaderCircle className="spin" size={19} />
              กำลังเก็บนัดของเรา…
            </>
          ) : (
            <>
              ตกลง แล้วเจอกันนะ <ArrowRight size={18} />
            </>
          )}
        </button>
        <DeclineButton
          attempts={attempts}
          onAttempt={setAttempts}
          disabled={busy}
          acceptRef={acceptRef}
        />
      </section>
    </div>,
    document.body,
  );
}
