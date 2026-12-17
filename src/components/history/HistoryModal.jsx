import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bookmark, CalendarDays, Clock3, ExternalLink, Heart, Link, Trash2, X } from 'lucide-react';
import { bangkokNow, formatThaiDate } from '../../../shared/validation.js';
import { buildHistoryUrl, getHistoryEntryId } from '../../lib/history';
import CopyFallback from '../ui/CopyFallback';

export default function HistoryModal({
  entries,
  currentInvite,
  onOpen,
  onRemove,
  onClear,
  onClose,
  notify,
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [manualCopy, setManualCopy] = useState('');
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const currentId = currentInvite ? getHistoryEntryId(currentInvite) : '';
  const today = bangkokNow().date;

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const elements = [
        ...dialogRef.current.querySelectorAll('button:not(:disabled), [href], [tabindex="0"]'),
      ];
      const first = elements[0];
      const last = elements.at(-1);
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

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  async function copyEntry(entry) {
    const url = buildHistoryUrl(entry);
    try {
      await navigator.clipboard.writeText(url);
      notify('คัดลอกลิงก์จากประวัติแล้ว ♡');
    } catch {
      setManualCopy(url);
    }
  }

  return createPortal(
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="history-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
        aria-describedby="history-description"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="history-header">
          <div>
            <p className="eyebrow">
              <span /> OUR LITTLE ARCHIVE
            </p>
            <h2 id="history-title">ประวัติการเดทของเรา</h2>
            <p id="history-description" className="muted history-subtitle">
              เก็บคำชวนและความทรงจำไว้เปิดดูซ้ำบนเครื่องนี้
            </p>
          </div>
          <button
            type="button"
            className="icon-close"
            ref={closeRef}
            onClick={onClose}
            aria-label="ปิดหน้าต่างประวัติ"
          >
            <X size={18} />
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="history-empty">
            <div className="history-empty-seal">
              <Bookmark size={22} />
            </div>
            <strong>ยังไม่มีประวัติที่เก็บไว้เลย</strong>
            <p>เมื่อยืนยันคำชวน หรือกด “บันทึกเก็บไว้ในประวัติ” จากหน้าสรุป รายการจะมาอยู่ที่นี่ ♡</p>
          </div>
        ) : (
          <>
            <ul className="history-list">
              {entries.map((entry) => {
                const { invite } = entry;
                const isCurrent = currentId === entry.id;
                const upcoming = invite.d >= today;
                return (
                  <li key={entry.id} className={`history-card ${isCurrent ? 'is-current' : ''}`}>
                    <div className="history-card-top">
                      <div className="history-card-title">
                        <Heart size={14} />
                        <strong>{invite.n}</strong>
                      </div>
                      <span className={`history-tag ${upcoming ? 'upcoming' : 'past'}`}>
                        {isCurrent ? 'กำลังเปิดดู' : upcoming ? 'กำลังจะถึง' : 'ความทรงจำที่ผ่านมา'}
                      </span>
                    </div>
                    <div className="history-meta">
                      <span>
                        <CalendarDays size={13} />
                        {formatThaiDate(invite.d)}
                      </span>
                      <span>
                        <Clock3 size={13} />
                        {invite.t} น.
                      </span>
                    </div>
                    <p className="history-wish">{invite.w}</p>
                    <div className="history-card-actions">
                      <button
                        type="button"
                        className="history-action-open"
                        onClick={() => onOpen(entry)}
                      >
                        <ExternalLink size={14} />
                        เปิดดูสรุป
                      </button>
                      <button
                        type="button"
                        className="history-action-copy"
                        onClick={() => copyEntry(entry)}
                      >
                        <Link size={14} />
                        คัดลอกลิงก์
                      </button>
                      <button
                        type="button"
                        className="history-action-delete"
                        onClick={() => {
                          setConfirmClear(false);
                          onRemove(entry.id);
                        }}
                        aria-label={`ลบนัดกับ ${invite.n} ออกจากประวัติ`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {manualCopy && <CopyFallback value={manualCopy} onClose={() => setManualCopy('')} />}
            <div className="history-footer">
              <span>ทั้งหมด {entries.length} นัด</span>
              {confirmClear ? (
                <div className="history-clear-confirm">
                  <button
                    type="button"
                    className="text-button danger"
                    onClick={() => {
                      setConfirmClear(false);
                      onClear();
                    }}
                  >
                    ยืนยันล้างทั้งหมด
                  </button>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setConfirmClear(false)}
                  >
                    ยกเลิก
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setConfirmClear(true)}
                >
                  ล้างประวัติทั้งหมด
                </button>
              )}
            </div>
          </>
        )}

        <p className="history-storage-note">
          ข้อมูลประวัติเก็บไว้ในเบราว์เซอร์เครื่องนี้เท่านั้น ไม่ได้ส่งขึ้นฐานข้อมูลภายนอก
        </p>
      </section>
    </div>,
    document.body,
  );
}
