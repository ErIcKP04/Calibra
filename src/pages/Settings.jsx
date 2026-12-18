import { useState } from 'react';
import { Keyboard, ListChecks, RotateCcw, Info, Trash2, Pencil } from 'lucide-react';
import { useApp, DEFAULT_SETTINGS } from '../AppState.jsx';
import { Card, Kbd, Notice, Toggle } from '../components/ui.jsx';
import { DEFAULT_HOTKEYS, HOTKEY_LABELS, eventToAccelerator } from '../lib/hotkeys.js';
import { fmt } from '../lib/math.js';

export default function Settings() {
  const { settings, update, hotkeyFailures, info, notify, api } = useApp();
  const [capturing, setCapturing] = useState(null);
  const autoOn = settings.autoInput && settings.autoInputAck;

  const capture = (action) => (e) => {
    e.preventDefault();
    if (e.key === 'Escape') return setCapturing(null);
    const acc = eventToAccelerator(e);
    if (!acc) return;
    if (!/(Ctrl|Alt|Super)\+/.test(acc) && !/^F\d/.test(acc)) {
      notify('Use Alt, Ctrl ou Win junto com a tecla (ou uma tecla F).', 'warn');
      return;
    }
    update((s) => ({ hotkeys: { ...s.hotkeys, [action]: acc } }));
    setCapturing(null);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Ajustes</h1>
          <p className="muted">Atalhos de teclado, jogos salvos e outras opções.</p>
        </div>
      </div>

      <Card title="Atalhos de teclado" icon={Keyboard} subtitle="Funcionam mesmo com o jogo aberto. Clique em um atalho e aperte a nova combinação.">
        <Notice kind="info">Escolha combinações que o seu jogo não use. Os atalhos do giro automático só ficam ativos quando ele está ligado.</Notice>
        <div className="table compact">
          {Object.entries(HOTKEY_LABELS).map(([k, meta]) => (
            <div className="trow" key={k}>
              <span className="tname">
                {meta.name}
                {!meta.safe && !autoOn && <span className="pill">inativo</span>}
              </span>
              <button className={`hotkey-btn ${capturing === k ? 'capturing' : ''}`} onClick={() => setCapturing(k)} onKeyDown={capturing === k ? capture(k) : undefined} onBlur={() => setCapturing(null)}>
                {capturing === k ? 'Aperte a combinação… (Esc cancela)' : <Kbd accel={settings.hotkeys[k]} />}
              </button>
            </div>
          ))}
        </div>
        {hotkeyFailures.length > 0 && (
          <Notice kind="warn">Não foi possível registrar: {hotkeyFailures.map((f) => `${HOTKEY_LABELS[f.action]?.name} (${f.accel})`).join(', ')}. Outro programa pode estar usando.</Notice>
        )}
        <button className="btn ghost sm" onClick={() => update({ hotkeys: DEFAULT_HOTKEYS })}>
          <RotateCcw size={14} /> Voltar atalhos ao padrão
        </button>
      </Card>

      <Card title="Giro automático" icon={Info}>
        <Toggle
          checked={autoOn}
          onChange={(v) => update(v ? { autoInput: true } : { autoInput: false })}
          label="Permitir que o app mova o mouse sozinho"
          hint={settings.autoInputAck ? 'Você já leu o aviso de anti-cheat.' : 'Para ligar pela primeira vez, vá até a página “Giro automático” e leia o aviso.'}
        />
      </Card>

      <Card title="Seus jogos medidos" icon={ListChecks}>
        {!settings.customPresets.length && <p className="muted">Nenhum ainda. Salve um na página “Medir”.</p>}
        <div className="table compact">
          {settings.customPresets.map((p) => (
            <div className="trow" key={p.id}>
              <span className="tname">
                {p.name} {p.note && <span className="pill">{p.note}</span>}
              </span>
              <span className="tval">{fmt(p.yaw, 8)}°</span>
              <span className="chips">
                <button
                  className="icon-btn"
                  title="Renomear"
                  onClick={() => {
                    const name = window.prompt('Novo nome:', p.name);
                    if (name && name.trim()) update((s) => ({ customPresets: s.customPresets.map((x) => (x.id === p.id ? { ...x, name: name.trim() } : x)) }));
                  }}
                >
                  <Pencil size={14} />
                </button>
                <button
                  className="icon-btn"
                  title="Apagar"
                  onClick={() => {
                    if (window.confirm(`Apagar “${p.name}”?`))
                      update((s) => ({
                        customPresets: s.customPresets.filter((x) => x.id !== p.id),
                        sourceId: s.sourceId === p.id ? 'cs2' : s.sourceId,
                        targetId: s.targetId === p.id ? 'valorant' : s.targetId,
                      }));
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Sobre" icon={Info}>
        <p className="muted small">
          Versão {info.version || '1.0.0'}. Inspirado no{' '}
          <a onClick={() => api?.openExternal('https://github.com/KovaaK/SensitivityMatcher')}>Sensitivity Matcher</a> (KovaaK e colaboradores), distribuído sob a licença
          GPL-3.0; este app também é GPL-3.0. Suas configurações ficam em: <code>{info.settingsPath}</code>
        </p>
        <button
          className="btn ghost sm"
          onClick={() => {
            if (window.confirm('Voltar todas as configurações ao padrão? Seus jogos medidos serão mantidos.'))
              update((s) => ({ ...DEFAULT_SETTINGS, customPresets: s.customPresets, welcomed: true }));
          }}
        >
          <RotateCcw size={14} /> Restaurar padrões
        </button>
      </Card>
    </div>
  );
}
