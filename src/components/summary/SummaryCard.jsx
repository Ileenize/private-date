import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CalendarPlus,
  Check,
  Copy,
  Download,
  Heart,
  History,
  Link,
  Share2,
} from 'lucide-react';
import InviteDetails from './InviteDetails';
import CopyFallback from '../ui/CopyFallback';
import { downloadCalendar, googleCalendarUrl, summaryText } from '../../lib/calendar';
import { encodePayload } from '../../lib/payload';

export default function SummaryCard({
  invite,
  notify,
  celebrate,
  isSaved = false,
  historyCount = 0,
  onToggleHistory,
  onOpenHistory,
}) {
  const [manualCopy, setManualCopy] = useState('');
  const headingRef = useRef(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  async function copy(value, message) {
    try {
      await navigator.clipboard.writeText(value);
      notify(message);
    } catch {
      setManualCopy(value);
    }
  }
  async function share() {
    if (!navigator.share) return copy(window.location.href, 'คัดลอกลิงก์แล้ว ส่งให้คนชวนได้เลย ♡');
    try {
      await navigator.share({
        title: 'นัดของเราสองคน ♡',
        text: summaryText(invite),
        url: window.location.href,
      });
    } catch (error) {
      if (error.name !== 'AbortError') setManualCopy(window.location.href);
    }
  }
  function toggleSave() {
    if (!onToggleHistory) return;
    const search = window.location.search || `?r=${encodePayload(invite)}`;
    onToggleHistory(invite, search);
  }
  return (
    <section className="summary-page">
      {celebrate && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} style={{ '--i': i }}>
              ♥
            </span>
          ))}
        </div>
      )}
      <div className="success-seal">
        <Check size={28} />
      </div>
      <div className="eyebrow center">IT’S A DATE!</div>
      <h1 ref={headingRef} tabIndex={-1}>
        เย้! มีนัดกับ<span>{invite.n}</span>แล้ว
      </h1>
      <p className="muted summary-subtitle">บันทึกความตั้งใจเล็ก ๆ แล้วไปสร้างความทรงจำด้วยกัน</p>
      <div className="summary-ticket">
        <div className="ticket-header">
          <span>
            <Heart size={17} /> OUR LITTLE DATE
          </span>
          <span className="status-pill">
            <span />
            ยืนยันแล้ว
          </span>
        </div>
        <InviteDetails invite={invite} />
        <div className="ticket-bottom">
          <span>ADMIT TWO</span>
          <p>
            {invite.a
              ? `เขินจนหนีไป ${invite.a} ครั้ง แต่สุดท้ายก็มีนัดกัน ♡`
              : 'ไม่ต้องคิดนาน ก็อยากเจอเหมือนกัน ♡'}
          </p>
          <span className="ticket-barcode" aria-hidden="true" />
        </div>
      </div>
      <div className="summary-actions">
        <button
          className="button primary"
          onClick={() => copy(window.location.href, 'คัดลอกลิงก์แล้ว ส่งให้คนชวนได้เลย ♡')}
        >
          <Link size={18} />
          คัดลอกลิงก์สรุปส่งให้คนชวน
        </button>
        <button
          className="button secondary"
          onClick={() => copy(summaryText(invite), 'คัดลอกข้อความสรุปแล้ว ♡')}
        >
          <Copy size={17} />
          คัดลอกข้อความสรุป
        </button>
        {onToggleHistory && (
          <div className="history-save-row">
            <button
              type="button"
              className={`button history-save-button ${isSaved ? 'saved' : 'secondary'}`}
              aria-pressed={isSaved}
              onClick={toggleSave}
            >
              {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
              {isSaved ? 'บันทึกในประวัติแล้ว ♡' : 'บันทึกเก็บไว้ในประวัติ'}
            </button>
            {onOpenHistory && (
              <button
                type="button"
                className="button secondary history-view-button"
                onClick={onOpenHistory}
              >
                <History size={16} />
                ดูประวัติ ({historyCount})
              </button>
            )}
          </div>
        )}
      </div>
      {manualCopy && <CopyFallback value={manualCopy} onClose={() => setManualCopy('')} />}
      <div className="calendar-actions">
        <a href={googleCalendarUrl(invite)} target="_blank" rel="noopener noreferrer">
          <CalendarPlus size={16} />
          Google Calendar
        </a>
        <button onClick={() => downloadCalendar(invite)}>
          <Download size={16} />
          ดาวน์โหลด .ics
        </button>
        <button onClick={share}>
          <Share2 size={16} />
          แชร์
        </button>
      </div>
      <p className="calendar-hint">ลงปฏิทินไว้ 2 ชั่วโมง ปรับเวลาได้ในแอปปฏิทิน</p>
      <p className="privacy-note">
        ส่งลิงก์นี้ให้เฉพาะคนที่อยากแชร์ด้วยนะ ใครมีลิงก์ก็เปิดดูนัดนี้ได้
        <br />
        รายละเอียดนัดนี้ยืนยันแล้ว จึงแก้ไขทับไม่ได้
      </p>
      <a className="text-button new-invite" href={window.location.pathname}>
        สร้างคำชวนครั้งใหม่ <span>↗</span>
      </a>
    </section>
  );
}
