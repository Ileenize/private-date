import { useEffect, useRef } from 'react';

export default function CopyFallback({ value, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  return (
    <div className="copy-fallback" role="region" aria-label="คัดลอกด้วยตนเอง">
      <p>เบราว์เซอร์นี้ยังคัดลอกอัตโนมัติไม่ได้ เลือกข้อความแล้วกดคัดลอกได้เลยนะ</p>
      <textarea ref={ref} value={value} readOnly aria-label="ข้อความสำหรับคัดลอก" rows={4} />
      <button className="text-button" onClick={onClose}>
        ปิดช่องคัดลอก
      </button>
    </div>
  );
}
