import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, Search, X, AlertTriangle } from 'lucide-react';
import { prettyAccelerator } from '../lib/hotkeys.js';
import { useApp } from '../AppState.jsx';

export function Card({ title, icon: Icon, subtitle, children, className = '', actions }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <header className="card-head">
          <div className="card-title">
            {Icon && <Icon size={18} />}
            <div>
              <h3>{title}</h3>
              {subtitle && <p className="muted small">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="card-actions">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, suffix, value, onChange, onBlur, placeholder, invalid, readOnly, big, inputMode = 'decimal', autoFocus }) {
  return (
    <label className={`field ${invalid ? 'invalid' : ''} ${big ? 'big' : ''}`}>
      {label && <span className="field-label">{label}</span>}
      <span className="field-box">
        <input
          value={value}
          placeholder={placeholder}
          readOnly={readOnly}
          inputMode={inputMode}
          autoFocus={autoFocus}
          spellCheck={false}
          onChange={(e) => onChange?.(e.target.value)}
          onBlur={onBlur}
        />
        {suffix && <span className="field-suffix">{suffix}</span>}
      </span>
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function Stat({ label, value, unit, tip, accent }) {
  return (
    <div className={`stat ${accent ? 'accent' : ''}`} title={tip}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">
        {value}
        {unit && <small> {unit}</small>}
      </span>
    </div>
  );
}

export function CopyButton({ text, label = 'Copiar', small }) {
  const { api, notify } = useApp();
  return (
    <button
      className={`btn ghost ${small ? 'sm' : ''}`}
      onClick={() => {
        api?.copy(text);
        notify('Copiado!');
      }}
      title="Copiar"
    >
      <Copy size={small ? 14 : 16} />
      {label && <span>{label}</span>}
    </button>
  );
}

export function Kbd({ accel }) {
  const parts = prettyAccelerator(accel);
  if (!Array.isArray(parts)) return <span className="muted">—</span>;
  return (
    <span className="kbd-group">
      {parts.map((p, i) => (
        <kbd key={i}>{p}</kbd>
      ))}
    </span>
  );
}

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track">
        <span className="toggle-thumb" />
      </span>
      <span>
        <span className="toggle-label">{label}</span>
        {hint && <span className="field-hint block">{hint}</span>}
      </span>
    </label>
  );
}

export function Segmented({ value, onChange, options }) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button key={o.value} className={value === o.value ? 'active' : ''} onClick={() => onChange(o.value)}>
          {o.icon && <o.icon size={16} />}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Notice({ kind = 'info', title, children, icon: Icon }) {
  const I = Icon || AlertTriangle;
  return (
    <div className={`notice ${kind}`}>
      <I size={18} />
      <div>
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function Modal({ title, onClose, children, footer }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <header>
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </div>
  );
}

/** Seletor de jogo com busca. */
export function GameSelect({ value, onChange, presets, label }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef(null);
  const current = presets.find((p) => p.id === value);

  useEffect(() => {
    if (!open) return;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);

  const groups = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = presets.filter((p) => !term || (p.name + ' ' + (p.tags || '')).toLowerCase().includes(term));
    const out = {};
    for (const p of list) (out[p.group] = out[p.group] || []).push(p);
    return out;
  }, [presets, q]);

  return (
    <div className="field" ref={ref}>
      {label && <span className="field-label">{label}</span>}
      <button type="button" className={`select-btn ${open ? 'open' : ''}`} onClick={() => setOpen((o) => !o)}>
        <span className="select-name">{current ? current.name : 'Escolha um jogo'}</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="select-pop">
          <div className="select-search">
            <Search size={15} />
            <input autoFocus placeholder="Buscar jogo…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="select-list">
            {Object.entries(groups).map(([g, items]) => (
              <div key={g}>
                <div className="select-group">{g}</div>
                {items.map((p) => (
                  <button
                    key={p.id}
                    className={`select-item ${p.id === value ? 'active' : ''}`}
                    onClick={() => {
                      onChange(p.id);
                      setOpen(false);
                      setQ('');
                    }}
                  >
                    <span>{p.name}</span>
                    {p.check && <span className="pill warn" title="Valor pode variar; confirme medindo">confirmar</span>}
                    {p.id === value && <Check size={15} />}
                  </button>
                ))}
              </div>
            ))}
            {!Object.keys(groups).length && <div className="muted small pad">Nenhum jogo encontrado. Use a aba “Medir”.</div>}
          </div>
        </div>
      )}
    </div>
  );
}
