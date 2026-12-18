import { ArrowLeftRight, Ruler, RotateCw, BookOpen, Settings as Cog, ShieldCheck, ShieldAlert, Circle } from 'lucide-react';
import { useApp } from './AppState.jsx';
import Converter from './pages/Converter.jsx';
import Measure from './pages/Measure.jsx';
import Repeater from './pages/Repeater.jsx';
import Guide from './pages/Guide.jsx';
import Settings from './pages/Settings.jsx';
import { Modal } from './components/ui.jsx';
import { cm360, fmt } from './lib/math.js';
import logo from './assets/logo.png';

const NAV = [
  { id: 'converter', label: 'Converter', icon: ArrowLeftRight },
  { id: 'measure', label: 'Medir', icon: Ruler },
  { id: 'repeater', label: 'Giro automático', icon: RotateCw },
  { id: 'guide', label: 'Guia', icon: BookOpen },
  { id: 'settings', label: 'Ajustes', icon: Cog },
];

const PAGES = { converter: Converter, measure: Measure, repeater: Repeater, guide: Guide, settings: Settings };

export default function App() {
  const { page, setPage, derived, settings, update, toast, recording, repState } = useApp();
  const Page = PAGES[page];
  const autoOn = settings.autoInput && settings.autoInputAck;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img className="logo" src={logo} alt="" />
          <div>
            <strong>Calibra</strong>
          </div>
        </div>
        <nav>
          {NAV.map((n) => (
            <button key={n.id} className={`nav-item ${page === n.id ? 'active' : ''}`} onClick={() => setPage(n.id)}>
              <n.icon size={18} />
              <span>{n.label}</span>
              {n.id === 'repeater' && <span className={`dot ${autoOn ? 'on' : ''}`} />}
            </button>
          ))}
        </nav>
        <div className="side-foot">
          {derived.valid && (
            <div className="mini-stat">
              <span>Sua sens</span>
              <b>{fmt(cm360(derived.increment, derived.cpi), 1)} cm/360°</b>
              <small>{derived.source.name} · {settings.sensText}</small>
            </div>
          )}
          {recording && (
            <div className="mini-badge rec">
              <Circle size={10} /> Gravando mouse
            </div>
          )}
          {repState.running && <div className="mini-badge warn">Girando…</div>}
          <div className={`mini-badge ${autoOn ? 'warn' : 'ok'}`} title="Modo de segurança">
            {autoOn ? <ShieldAlert size={14} /> : <ShieldCheck size={14} />}
            {autoOn ? 'Giro automático ligado' : 'Modo seguro'}
          </div>
        </div>
      </aside>
      <main className="content" key={page}>
        <Page />
      </main>
      {toast && (
        <div className={`toast ${toast.kind}`} key={toast.id}>
          {toast.text}
        </div>
      )}
      {!settings.welcomed && (
        <Modal
          title="Bem-vindo!"
          onClose={() => update({ welcomed: true })}
          footer={
            <>
              <button
                className="btn ghost"
                onClick={() => {
                  update({ welcomed: true });
                  setPage('guide');
                }}
              >
                Abrir o guia
              </button>
              <button className="btn primary" onClick={() => update({ welcomed: true })}>
                Começar
              </button>
            </>
          }
        >
          <p>O Calibra converte a sua sensibilidade entre jogos para a mira girar igual em todos.</p>
          <ul className="defs">
            <li>
              <b>Converter</b>: escolha o jogo de origem, a sens, e veja o valor no jogo novo.
            </li>
            <li>
              <b>Medir</b>: jogo fora da lista? Meça com régua ou gravando o movimento do mouse. Seguro, nada é enviado ao jogo.
            </li>
            <li>
              <b>Giro automático</b>: opcional e desligado por padrão (pode chamar atenção de anti-cheats).
            </li>
          </ul>
          <p className="muted">Na dúvida, a página Guia explica tudo passo a passo.</p>
        </Modal>
      )}
    </div>
  );
}
