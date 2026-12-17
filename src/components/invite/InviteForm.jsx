import { useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Coffee,
  Heart,
  MapPin,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { bangkokNow, charCount, dateLimits, validateInvite } from '../../../shared/validation.js';

const initial = { n: '', d: '', t: '', w: '', a: 0 };
const ideas = [
  { text: 'คาเฟ่สักร้าน', icon: Coffee },
  { text: 'กินของอร่อย', icon: Heart },
  { text: 'เดินเล่นด้วยกัน', icon: MapPin },
];

export default function InviteForm({ onReview, notice }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const refs = useRef({});
  const limits = dateLimits();
  const count = charCount(form.w);
  const completed = [Boolean(form.n.trim()), Boolean(form.d && form.t), Boolean(form.w.trim())];
  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };
  function submit(event) {
    event.preventDefault();
    const result = validateInvite(form);
    setErrors(result.errors);
    if (!result.valid) {
      refs.current[Object.keys(result.errors)[0]]?.focus();
      return;
    }
    setForm(result.data);
    onReview(result.data);
  }
  function fieldProps(key) {
    return {
      id: key,
      name: key,
      value: form[key],
      ref: (el) => {
        refs.current[key] = el;
      },
      onChange: (event) => update(key, event.target.value),
      'aria-invalid': Boolean(errors[key]),
      'aria-describedby': errors[key] ? `${key}-error` : undefined,
      required: true,
    };
  }
  const error = (key) =>
    errors[key] && (
      <p className="field-error" id={`${key}-error`}>
        {errors[key]}
      </p>
    );
  return (
    <section className="form-card" aria-labelledby="form-title">
      <div className="card-topline">
        <span className="card-kicker">
          <span className="small-heart">♡</span> LET’S MAKE A LITTLE PLAN
        </span>
        <span className="edition">FOR TWO</span>
      </div>
      <h2 id="form-title">ไปเดทกันไหม?</h2>
      <p className="card-description">เติมความอยากของเธอ ที่เหลือให้เราเป็นคนชวน</p>
      <ol className="progress-steps" aria-label="ขั้นตอนกรอกข้อมูล">
        {['บอกชื่อ', 'เลือกวัน', 'บอกสิ่งที่อยากทำ'].map((label, i) => (
          <li key={label} className={completed[i] ? 'complete' : ''}>
            <span>{completed[i] ? '✓' : `0${i + 1}`}</span>
            {label}
          </li>
        ))}
      </ol>
      {notice && (
        <div className="notice" role="alert">
          {notice}
        </div>
      )}
      <form onSubmit={submit} noValidate>
        <div className="field-group">
          <label htmlFor="n">
            <UserRound size={16} />
            เรียกเธอว่าอะไรดี <span>*</span>
          </label>
          <input
            {...fieldProps('n')}
            type="text"
            autoComplete="given-name"
            placeholder="ชื่อเล่นของเธอ"
            maxLength={90}
            onBlur={() => update('n', form.n.trim())}
          />
          {error('n')}
        </div>
        <div className="date-time-grid">
          <div className="field-group">
            <label htmlFor="d">
              <CalendarDays size={16} />
              วันไหนดี <span>*</span>
            </label>
            <input {...fieldProps('d')} type="date" min={limits.min} max={limits.max} />
            {error('d')}
          </div>
          <div className="field-group">
            <label htmlFor="t">
              <Clock3 size={16} />
              กี่โมงดี <span>*</span>
            </label>
            <input
              {...fieldProps('t')}
              type="time"
              min={form.d === limits.min ? bangkokNow().time : undefined}
              step="60"
            />
            {error('t')}
          </div>
        </div>
        <div className="field-group wish-group">
          <label htmlFor="w">
            <Sparkles size={16} />
            อยากไปไหน หรืออยากได้อะไร <span>*</span>
          </label>
          <textarea
            {...fieldProps('w')}
            rows={3}
            maxLength={900}
            placeholder="กินชาบู / คาเฟ่ / ชานมไข่มุก หรือแค่อยากเจอกัน..."
          />
          <span className={`char-counter ${count > 300 ? 'over-limit' : ''}`}>{count} / 300</span>
          {error('w')}
        </div>
        <div className="idea-chips" aria-label="ไอเดียสำหรับเดท">
          {ideas.map(({ text, icon: Icon }) => (
            <button
              key={text}
              type="button"
              aria-pressed={form.w === text}
              className={form.w === text ? 'selected' : ''}
              onClick={() => update('w', text)}
            >
              <Icon size={13} />
              {text}
            </button>
          ))}
        </div>
        <div className="form-divider" />
        <button className="button primary w-full" type="submit">
          ตกลง ไปเดทกัน <ArrowRight size={18} />
        </button>
        <p className="form-footnote">
          <Heart size={12} />
          อีกแค่นิดเดียว ก็มีนัดให้ตั้งตารอแล้ว
        </p>
      </form>
    </section>
  );
}
