import { Heart, History, LockKeyhole } from 'lucide-react';

export default function Header({ historyCount = 0, onOpenHistory }) {
  return (
    <header className="site-header">
      <a href={window.location.pathname} className="brand" aria-label="little date หน้าหลัก">
        <span className="brand-mark">
          <Heart size={21} strokeWidth={1.7} />
        </span>
        little date<span className="brand-dot">.</span>
      </a>
      <div className="header-right">
        <span className="private-label">
          <LockKeyhole size={13} /> a little space, just for us
        </span>
        {onOpenHistory && (
          <button
            type="button"
            className="history-trigger"
            onClick={onOpenHistory}
            aria-label={historyCount > 0 ? `ประวัติการเดท (${historyCount} รายการ)` : 'ประวัติการเดท'}
          >
            <History size={15} />
            <span>ประวัติเดท</span>
            {historyCount > 0 && <span className="history-badge">{historyCount}</span>}
          </button>
        )}
      </div>
    </header>
  );
}
