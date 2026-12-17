import { ArrowUpRight, Heart, Sparkles } from 'lucide-react';
import DateIllustration from './DateIllustration';

export default function InviteIntro() {
  return (
    <section className="invite-intro">
      <div className="eyebrow">
        <span /> A LITTLE INVITATION FOR YOU
      </div>
      <h1>
        มีวันดี ๆ<br />
        ให้เราไปใช้
        <span className="accent-word">
          ด้วยกัน
          <svg viewBox="0 0 210 15" aria-hidden="true">
            <path d="M3 10Q90 0 206 8M20 14Q100 5 188 11" />
          </svg>
        </span>
      </h1>
      <p className="intro-description">
        ไม่ต้องเป็นวันพิเศษก็ได้
        <br />
        แค่มีเธอไปด้วย วันธรรมดาก็น่าจดจำแล้ว
      </p>
      <DateIllustration />
      <div className="intro-note">
        <span className="note-icon">
          <Heart size={19} />
        </span>
        <div>
          <strong>หนึ่งคำชวน ความทรงจำของเราสองคน</strong>
          <p>เลือกวัน บอกสิ่งที่อยากทำ แล้วเจอกันนะ</p>
        </div>
        <ArrowUpRight className="note-arrow" size={20} />
      </div>
      <div className="handwritten">
        <Sparkles size={15} /> no perfect plans, just good company.
      </div>
    </section>
  );
}
