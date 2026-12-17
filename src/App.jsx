import { useEffect, useRef, useState } from 'react';
import { Heart, RefreshCw } from 'lucide-react';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import InviteIntro from './components/invite/InviteIntro';
import InviteForm from './components/invite/InviteForm';
import ConfirmModal from './components/invite/ConfirmModal';
import SummaryCard from './components/summary/SummaryCard';
import HistoryModal from './components/history/HistoryModal';
import Toast from './components/ui/Toast';
import { useToast } from './hooks/useToast';
import {
  buildHistoryPath,
  clearHistory,
  getHistoryEntryId,
  isInviteSaved,
  loadHistory,
  removeHistoryEntry,
  saveHistoryEntry,
} from './lib/history';
import { loadInvite, saveInvite } from './services/inviteService';

export default function App() {
  const [invite, setInvite] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const [history, setHistory] = useState(() => loadHistory());
  const [historyOpen, setHistoryOpen] = useState(false);
  const saving = useRef(false);
  const { message, notify } = useToast();
  useEffect(() => {
    let controller;
    async function sync() {
      controller?.abort();
      const current = new AbortController();
      controller = current;
      setLoading(true);
      setLoadError('');
      setDraft(null);
      try {
        const loaded = await loadInvite(window.location.search, current.signal);
        if (!current.signal.aborted) setInvite(loaded);
      } catch (error) {
        if (current.signal.aborted) return;
        if ([400, 404].includes(error.status)) {
          setNotice(error.message);
          setInvite(null);
          window.history.replaceState(null, '', window.location.pathname);
        } else setLoadError(error.message);
      } finally {
        if (!current.signal.aborted) setLoading(false);
      }
    }
    sync();
    window.addEventListener('popstate', sync);
    return () => {
      controller?.abort();
      window.removeEventListener('popstate', sync);
    };
  }, []);
  async function confirm(data) {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      const saved = await saveInvite(data);
      const search = new URL(saved.url).search;
      setHistory(saveHistoryEntry(saved.invite, search));
      window.history.replaceState(null, '', saved.url);
      setInvite(saved.invite);
      setDraft(null);
      setCelebrate(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (error) {
      setError(error.message);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  function toggleHistory(targetInvite, search) {
    if (isInviteSaved(targetInvite, history)) {
      setHistory(removeHistoryEntry(getHistoryEntryId(targetInvite)));
      notify('นำนัดนี้ออกจากประวัติแล้ว');
    } else {
      setHistory(saveHistoryEntry(targetInvite, search));
      notify('บันทึกนัดนี้ลงประวัติแล้ว ♡');
    }
  }
  function openHistoryEntry(entry) {
    window.history.pushState(null, '', buildHistoryPath(entry));
    setInvite(entry.invite);
    setDraft(null);
    setLoadError('');
    setNotice('');
    setCelebrate(false);
    setHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  return (
    <div className="app-shell">
      <Header historyCount={history.length} onOpenHistory={() => setHistoryOpen(true)} />
      <main id="main">
        {loading ? (
          <div className="loading-state" role="status">
            <Heart className="pulse" size={30} />
            <p>กำลังเปิดคำชวนของเรา…</p>
          </div>
        ) : loadError ? (
          <div className="loading-state">
            <h1>เปิดนัดหมายยังไม่ได้</h1>
            <p role="alert">{loadError}</p>
            <button className="button primary" onClick={() => window.location.reload()}>
              <RefreshCw size={17} />
              ลองอีกครั้ง
            </button>
          </div>
        ) : invite ? (
          <SummaryCard
            invite={invite}
            notify={notify}
            celebrate={celebrate}
            isSaved={isInviteSaved(invite, history)}
            historyCount={history.length}
            onToggleHistory={toggleHistory}
            onOpenHistory={() => setHistoryOpen(true)}
          />
        ) : (
          <div className="invite-layout">
            <InviteIntro />
            <InviteForm
              onReview={(data) => {
                setDraft(data);
                setError('');
              }}
              notice={notice}
            />
          </div>
        )}
      </main>
      <Footer />
      <Toast message={message} />
      {draft && (
        <ConfirmModal
          invite={draft}
          onConfirm={confirm}
          busy={busy}
          error={error}
          onEdit={() => setDraft(null)}
        />
      )}
      {historyOpen && (
        <HistoryModal
          entries={history}
          currentInvite={invite}
          onOpen={openHistoryEntry}
          onRemove={(id) => {
            setHistory(removeHistoryEntry(id));
            notify('ลบนัดนี้ออกจากประวัติแล้ว');
          }}
          onClear={() => {
            setHistory(clearHistory());
            notify('ล้างประวัติการเดททั้งหมดแล้ว');
          }}
          onClose={() => setHistoryOpen(false)}
          notify={notify}
        />
      )}
    </div>
  );
}
