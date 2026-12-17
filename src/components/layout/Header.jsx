import { Heart, LockKeyhole } from 'lucide-react';

export default function Header() {
  return (
    <header className="site-header">
      <a href={window.location.pathname} className="brand" aria-label="little date หน้าหลัก">
        <span className="brand-mark">
          <Heart size={21} strokeWidth={1.7} />
        </span>
        little date<span className="brand-dot">.</span>
      </a>
      <span className="private-label">
        <LockKeyhole size={13} /> a little space, just for us
      </span>
    </header>
  );
}
