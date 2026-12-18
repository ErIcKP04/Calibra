import { useState } from 'react';
import { RotateCw, Repeat, OctagonX, ShieldAlert, Power, Settings2, Keyboard } from 'lucide-react';
import { useApp } from '../AppState.jsx';
import { Card, Field, Kbd, Notice, Stat } from '../components/ui.jsx';
import { fmt, isPos, parseNum } from '../lib/math.js';
import { HOTKEY_LABELS } from '../lib/hotkeys.js';

export function AntiCheatWarning() {
  return (
    <Notice kind="danger" title="Leia antes de ativar: risco com anti-cheat">
      <p>
        O giro automático funciona como o original: o app <b>envia movimento de mouse simulado</b> para o Windows. Ele não abre, não lê e não altera o jogo, mas alguns
        anti-cheats (por exemplo Vanguard do Valorant, FACEIT, ESEA, EasyAntiCheat, BattlEye) conseguem perceber que o movimento não veio de um mouse de verdade. Isso pode
        ser bloqueado ou, no pior caso, gerar punição.
      </p>
      <p>
        <b>Para não correr risco:</b> use o giro automático só em jogos sem anti-cheat, em modos offline/treino ou em aim trainers (KovaaK's, Aim Lab). Nos jogos
        competitivos, prefira os métodos manuais (régua ou gravação), que são 100% seguros. Nenhum programa consegue garantir risco zero com input simulado.
      </p>
    </Notice>
  );
}

export default function Repeater() {
  const { settings, update, derived, doTurn, stopTurn, repState, countdown, repeaterTarget, hotkeyFailures, info, setPage } = useApp();
  const [ack, setAck] = useState(false);
  const enabled = settings.autoInput && settings.autoInputAck;
  const rep = settings.rep;
  const setRep = (k, v) => {
    const n = parseNum(v);
    update((s) => ({ rep: { ...s.rep, [k]: isPos(n) ? n : s.rep[k] } }));
  };

  if (!enabled) {
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Giro automático</h1>
            <p className="muted">O app gira a mira sozinho uma volta exata, para você ajustar a sens do jogo novo até a volta bater. Desligado por padrão.</p>
          </div>
        </div>
        <Card title="Ativar giro automático" icon={ShieldAlert}>
          <AntiCheatWarning />
          {!info.nativeOk && <Notice kind="warn">Este PC não carregou o módulo do Windows necessário ({info.nativeError}).</Notice>}
          <label className="check">
            <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
            Entendi o risco e vou usar só onde for seguro.
          </label>
          <div className="row gap">
            <button className="btn primary" disabled={!ack || !info.nativeOk} onClick={() => update({ autoInput: true, autoInputAck: true })}>
              <Power size={16} /> Ativar giro automático
            </button>
            <button className="btn ghost" onClick={() => setPage('measure')}>
              Prefiro medir manualmente
            </button>
          </div>
        </Card>
      </div>
    );
  }

  const target = repeaterTarget();
  const counts = isPos(target.increment) ? 360 / target.increment : NaN;
  const estSec = isPos(counts) ? (rep.cycles * (Math.floor(counts / target.partition) + 1)) / rep.freq : NaN;
  const hk = settings.hotkeys;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Giro automático</h1>
          <p className="muted">Use os atalhos com o jogo aberto. O app gira exatamente 360° com a sens escolhida no conversor.</p>
        </div>
        <button className="btn ghost" onClick={() => update({ autoInput: false })}>
          <Power size={16} /> Desligar
        </button>
      </div>

      <Card title="Como combinar a sens com um jogo novo" icon={RotateCw}>
        <ol className="steps">
          <li>
            No <a onClick={() => setPage('converter')}>Conversor</a>, escolha o jogo de onde vem e sua sens (agora: <b>{target.label}</b>).
          </li>
          <li>Abra o jogo novo, mire num ponto fácil de ver.</li>
          <li>
            Aperte <Kbd accel={hk.turnOnce} /> para girar 1 volta, ou <Kbd accel={hk.turnMany} /> para {rep.cycles} voltas seguidas.
          </li>
          <li>Se a mira não voltar no mesmo ponto, ajuste a sens do jogo e teste de novo. Quando bater certinho, pronto!</li>
          <li>
            Para parar a qualquer momento: <Kbd accel={hk.stop} />.
          </li>
        </ol>
        <div className="stats">
          <Stat label="girando com" value={isPos(target.increment) ? fmt(target.increment, 6) : '—'} unit="°/contagem" accent />
          <Stat label="contagens por volta" value={fmt(counts, 2)} />
          <Stat label={`tempo de ${rep.cycles} voltas`} value={isPos(estSec) ? fmt(estSec, 1) : '—'} unit="s" />
        </div>
        <div className="row gap wrap">
          <button className="btn primary" disabled={repState.running || !derived.valid} onClick={() => doTurn(1, { withCountdown: true })}>
            <RotateCw size={16} /> Girar 1 volta
          </button>
          <button className="btn primary" disabled={repState.running || !derived.valid} onClick={() => doTurn(rep.cycles, { withCountdown: true })}>
            <Repeat size={16} /> Girar {rep.cycles} voltas
          </button>
          <button className="btn danger" onClick={stopTurn}>
            <OctagonX size={16} /> Parar
          </button>
          {countdown > 0 && <span className="pill big">Troque para o jogo… {countdown}</span>}
          {repState.running && (
            <span className="pill big">
              Volta {repState.cycle}/{repState.cycles}
            </span>
          )}
        </div>
        <p className="muted small">Pelos botões o giro começa após {rep.countdown}s, para dar tempo de voltar ao jogo. Pelos atalhos é na hora.</p>
      </Card>

      <div className="two-col">
        <Card title="Opções do giro" icon={Settings2}>
          <Field
            label="Contagens por movimento"
            value={String(rep.partition)}
            onChange={(v) => setRep('partition', v)}
            hint="Tamanho de cada “passo”. Em jogos sem raw input, não passe da metade da largura da tela (ex.: 960 em 1920×1080)."
          />
          <Field label="Movimentos por segundo" suffix="Hz" value={String(rep.freq)} onChange={(v) => setRep('freq', v)} hint="Não use mais que o seu FPS no jogo." />
          <Field label="Voltas no giro longo" value={String(rep.cycles)} onChange={(v) => setRep('cycles', Math.round(parseNum(v)))} />
          <Field label="Contagem antes de girar (botões)" suffix="s" value={String(rep.countdown)} onChange={(v) => setRep('countdown', v)} />
        </Card>
        <Card title="Atalhos" icon={Keyboard} subtitle="Altere em Ajustes">
          <div className="table compact">
            {Object.keys(HOTKEY_LABELS).map((k) => (
              <div className="trow" key={k}>
                <span className="tname">{HOTKEY_LABELS[k].name}</span>
                <Kbd accel={hk[k]} />
              </div>
            ))}
          </div>
          {hotkeyFailures.length > 0 && (
            <Notice kind="warn">Alguns atalhos não puderam ser registrados (outro programa já usa): {hotkeyFailures.map((f) => f.accel).join(', ')}.</Notice>
          )}
        </Card>
      </div>
      <AntiCheatWarning />
    </div>
  );
}
