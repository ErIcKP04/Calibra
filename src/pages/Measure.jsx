import { useMemo, useState } from 'react';
import {
  Ruler, MousePointerClick, Wand2, Target, Trash2, Save, ArrowRightCircle, Circle, Square, RotateCw, Repeat, OctagonX,
  ChevronLeft, ChevronRight, RefreshCcw, Download, ShieldCheck, ShieldAlert,
} from 'lucide-react';
import { useApp } from '../AppState.jsx';
import { Card, Field, Kbd, Notice, Segmented, Stat } from '../components/ui.jsx';
import {
  boundMinCycles, boundUncertaintyPct, cm360, counts360, estimateFromAttempts, fmt, isPos, parseNum,
} from '../lib/math.js';

const TAGS = [
  { v: 'exact', label: 'Exata' },
  { v: 'over', label: 'Passou' },
  { v: 'under', label: 'Faltou' },
];

export default function Measure() {
  const { settings, updateMeasure, derived, setCpi } = useApp();
  const m = settings.measure;
  const sensInGame = parseNum(m.sensText);
  const cpi = derived.cpi;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Medir um jogo</h1>
          <p className="muted">Seu jogo não está na lista? Meça quanto ele gira e o app descobre o valor dele. Os dois primeiros métodos não mexem no jogo.</p>
        </div>
      </div>

      <Card title="1. Qual jogo você vai medir?" icon={Target}>
        <div className="row gap wrap">
          <Field label="Nome do jogo" inputMode="text" placeholder="Ex.: The Finals" value={m.gameName} onChange={(v) => updateMeasure({ gameName: v })} />
          <Field
            label="Sens que está usando nele"
            value={m.sensText}
            onChange={(v) => updateMeasure({ sensText: v })}
            invalid={!isPos(sensInGame)}
            hint="Exatamente o número que está nas configurações do jogo."
          />
          <Field label="CPI / DPI do mouse" value={settings.cpiText} onChange={setCpi} invalid={!isPos(cpi)} hint="Precisa estar certo no método da régua." />
        </div>
      </Card>

      <div className="method-pick">
        <h3>2. Escolha como medir</h3>
        <Segmented
          value={m.method}
          onChange={(v) => updateMeasure({ method: v })}
          options={[
            { value: 'ruler', label: 'Com régua', icon: Ruler },
            { value: 'record', label: 'Gravando o mouse', icon: MousePointerClick },
            { value: 'fine', label: 'Ajuste fino automático', icon: Wand2 },
          ]}
        />
        <p className="muted small method-safety">
          {m.method === 'fine' ? (
            <>
              <ShieldAlert size={14} /> Avançado: o app move o mouse sozinho. Leia o aviso de segurança.
            </>
          ) : (
            <>
              <ShieldCheck size={14} /> Seguro: nenhum movimento é enviado ao jogo. O app só lê o que você faz.
            </>
          )}
        </p>
      </div>

      {m.method === 'ruler' && <RulerMethod />}
      {m.method === 'record' && <RecordMethod />}
      {m.method === 'fine' && <FineMethod />}

      {m.method !== 'fine' && <AttemptsAndResult />}
    </div>
  );
}

function RulerMethod() {
  const { addAttempt, derived, notify } = useApp();
  const [cmText, setCmText] = useState('');
  const cm = parseNum(cmText);
  const add = () => {
    if (!isPos(cm) || !isPos(derived.cpi)) return;
    addAttempt((cm / 2.54) * derived.cpi, 'régua');
    setCmText('');
    notify('Medida adicionada.');
  };
  return (
    <Card title="Medir com régua" icon={Ruler} subtitle="100% manual. Funciona em qualquer jogo.">
      <ol className="steps">
        <li>No jogo, mire em um ponto bem fácil de ver (a quina de uma parede, um poste).</li>
        <li>Coloque o mouse encostado no começo de uma régua ou fita métrica na mesa.</li>
        <li>Arraste o mouse devagar, em linha reta para a direita, até a mira dar <b>uma volta completa</b> e voltar no mesmo ponto.</li>
        <li>Veja na régua quantos centímetros você andou e digite abaixo. Repita umas 3 vezes para ficar mais preciso.</li>
      </ol>
      <div className="row gap end">
        <Field label="Centímetros para 1 volta (360°)" suffix="cm" value={cmText} onChange={setCmText} placeholder="Ex.: 34,5" />
        <button className="btn primary" onClick={add} disabled={!isPos(cm) || !isPos(derived.cpi)}>
          Adicionar medida
        </button>
      </div>
      <p className="muted small">Dica: se o mouse escorregar ou você levantar ele no meio, descarte e faça de novo.</p>
    </Card>
  );
}

function RecordMethod() {
  const { recording, live, toggleRecord, settings } = useApp();
  const active = recording === 'record';
  return (
    <Card title="Gravar o movimento do mouse" icon={MousePointerClick} subtitle="Você gira com a mão; o app só conta o movimento (não envia nada ao jogo).">
      <ol className="steps">
        <li>No jogo, mire em um ponto fácil de ver.</li>
        <li>
          Aperte <Kbd accel={settings.hotkeys.toggleRec} /> (funciona com o jogo aberto) para começar a gravar. Você ouve um bipe.
        </li>
        <li>Gire com o mouse, devagar, uma volta completa até a mira voltar exatamente no ponto.</li>
        <li>
          Aperte <Kbd accel={settings.hotkeys.toggleRec} /> de novo para parar (bipe duplo). A tentativa aparece na lista abaixo.
        </li>
      </ol>
      <Notice kind="info">
        Se você passou um pouco do ponto, marque a tentativa como <b>Passou</b>; se não chegou, <b>Faltou</b>. O app usa isso para cercar o valor certo.
      </Notice>
      <div className="record-zone">
        <button className={`record-btn ${active ? 'on' : ''}`} onClick={() => toggleRecord(false)}>
          {active ? <Square size={22} /> : <Circle size={22} />}
          {active ? 'Parar gravação' : 'Começar a gravar'}
        </button>
        <div className="record-live">
          {active ? (
            <>
              <span className="pulse" /> Gravando… <b>{Math.abs(live.x)}</b> contagens
            </>
          ) : (
            <span className="muted">Pronto para gravar</span>
          )}
        </div>
      </div>
    </Card>
  );
}

function useMeasureResult(increment) {
  const { settings, derived } = useApp();
  const sensInGame = parseNum(settings.measure.sensText);
  if (!isPos(increment)) return null;
  return {
    increment,
    counts: 360 / increment,
    yaw: isPos(sensInGame) ? increment / sensInGame : NaN,
    cm: isPos(derived.cpi) ? cm360(increment, derived.cpi) : NaN,
  };
}

function SaveResult({ result, uncertaintyText }) {
  const { settings, addCustomPreset, update, setPage, notify } = useApp();
  const m = settings.measure;
  if (!result) return null;
  const canSave = isPos(result.yaw);
  const name = m.gameName.trim() || 'Jogo medido';
  const save = (andUse) => {
    const id = addCustomPreset(name, result.yaw, { note: uncertaintyText || '' });
    notify(`“${name}” salvo na lista de jogos.`);
    if (andUse) {
      update({ sourceId: id, sensText: m.sensText });
      setPage('converter');
    }
  };
  return (
    <div className="result-panel">
      <div className="stats">
        <Stat label="valor do jogo (yaw)" value={canSave ? fmt(result.yaw, 7) : '—'} unit="°" accent tip="Graus girados por contagem com sens 1" />
        <Stat label="contagens por 360°" value={fmt(result.counts, 1)} />
        <Stat label="cm por 360°" value={fmt(result.cm, 2)} unit="cm" />
        <Stat label="precisão estimada" value={uncertaintyText || '—'} />
      </div>
      <div className="row gap wrap">
        <button className="btn primary" disabled={!canSave} onClick={() => save(true)}>
          <ArrowRightCircle size={16} /> Salvar e usar no conversor
        </button>
        <button className="btn ghost" disabled={!canSave} onClick={() => save(false)}>
          <Save size={16} /> Só salvar na lista
        </button>
      </div>
    </div>
  );
}

function AttemptsAndResult() {
  const { settings, updateMeasure, derived } = useApp();
  const attempts = settings.measure.attempts;
  const est = useMemo(() => estimateFromAttempts(attempts), [attempts]);
  const result = useMeasureResult(est?.counts ? 360 / est.counts : NaN);

  let unc = '';
  if (est?.counts) {
    if (est.rangePct != null) unc = `± ${fmt(est.rangePct, 2)}%`;
    else if (est.spread != null) unc = `± ${fmt(est.spread, 2)}%`;
    else unc = '1 medida só';
  }

  return (
    <Card
      title="3. Tentativas e resultado"
      icon={Target}
      subtitle="Quanto mais tentativas, mais confiável."
      actions={
        attempts.length > 0 && (
          <button className="btn ghost sm" onClick={() => updateMeasure({ attempts: [] })}>
            <Trash2 size={14} /> Limpar
          </button>
        )
      }
    >
      {!attempts.length && <p className="muted">Nenhuma tentativa ainda. Faça uma medida acima.</p>}
      {attempts.length > 0 && (
        <div className="table compact">
          {attempts.map((a, i) => (
            <div className="trow" key={a.id}>
              <span className="tname">
                #{i + 1} <span className="pill">{a.source}</span>
              </span>
              <span className="tval">
                {fmt(a.counts, 0)} contagens{isPos(derived.cpi) && <small className="muted"> · {fmt((a.counts / derived.cpi) * 2.54, 1)} cm</small>}
              </span>
              <span className="chips">
                {TAGS.map((t) => (
                  <button
                    key={t.v}
                    className={`chip ${a.tag === t.v ? 'on ' + t.v : ''}`}
                    onClick={() => updateMeasure((m) => ({ attempts: m.attempts.map((x) => (x.id === a.id ? { ...x, tag: t.v } : x)) }))}
                  >
                    {t.label}
                  </button>
                ))}
                <button className="icon-btn" title="Apagar" onClick={() => updateMeasure((m) => ({ attempts: m.attempts.filter((x) => x.id !== a.id) }))}>
                  <Trash2 size={14} />
                </button>
              </span>
            </div>
          ))}
        </div>
      )}
      {est?.contradiction && (
        <Notice kind="warn" title="As marcações se contradizem">
          Uma tentativa marcada “Faltou” tem mais contagens que uma marcada “Passou”. Confira as marcações ou apague a tentativa errada.
        </Notice>
      )}
      {est && !est.counts && <Notice kind="info">Marque pelo menos uma tentativa como “Exata”, ou tenha uma “Passou” e uma “Faltou”.</Notice>}
      <SaveResult result={result} uncertaintyText={unc} />
    </Card>
  );
}

function FineMethod() {
  const { settings, derived, setPage, doTurn, stopTurn, fineOvershoot, fineUndershoot, fineReset, repState, countdown, api } = useApp();
  const enabled = settings.autoInput && settings.autoInputAck;
  const fine = settings.measure.fine;
  const est = useMemo(() => estimateFromAttempts(settings.measure.attempts), [settings.measure.attempts]);
  const result = useMeasureResult(fine.guess);
  const hk = settings.hotkeys;

  if (!enabled) {
    return (
      <Card title="Ajuste fino automático" icon={Wand2}>
        <Notice kind="warn" title="O giro automático está desligado">
          Este método faz o app mover o mouse sozinho, o que alguns anti-cheats podem considerar suspeito. Para usar, ative o giro automático (e leia o aviso) na página
          “Giro automático”. Se quiser zero risco, use “Com régua” ou “Gravando o mouse”.
        </Notice>
        <button className="btn primary" onClick={() => setPage('repeater')}>
          Ir para Giro automático
        </button>
      </Card>
    );
  }

  const startFrom = (inc) => {
    if (isPos(inc)) fineReset(inc);
  };

  const unc = boundUncertaintyPct(fine.guess, fine.bounds);
  const minCyc = boundMinCycles(fine.guess, fine.bounds);
  const uncText = Number.isFinite(unc) ? `± ${fmt(unc, 3)}%` : 'sem limites ainda';

  const exportCsv = () => {
    const lines = ['passo,palpite_graus,marcacao,limite_inferior,limite_superior'];
    fine.history.forEach((h, i) => lines.push([i + 1, h.guess, h.mark, h.lower, h.upper].join(',')));
    lines.push(`atual,${fine.guess},,${fine.bounds.lower},${fine.bounds.upper}`);
    api.saveText(lines.join('\n'), `medicao-${(settings.measure.gameName || 'jogo').replace(/[^\w-]+/g, '_')}.csv`);
  };

  return (
    <>
      <Card title="Ajuste fino automático" icon={Wand2} subtitle="O app gira; você diz se passou ou faltou. A cada resposta o erro cai pela metade.">
        <ol className="steps">
          <li>Escolha um ponto de partida (um palpite). O melhor é usar o resultado da régua ou da gravação.</li>
          <li>
            No jogo, mire num ponto e aperte <Kbd accel={hk.turnOnce} /> (1 volta) ou <Kbd accel={hk.turnMany} /> ({settings.rep.cycles} voltas).
          </li>
          <li>
            Se a mira parou <b>depois</b> do ponto, aperte <Kbd accel={hk.lessTurn} /> (passou). Se parou <b>antes</b>, aperte <Kbd accel={hk.moreTurn} /> (faltou).
          </li>
          <li>Repita até a mira voltar sempre no mesmo lugar, mesmo após muitas voltas. Errou uma marcação? <Kbd accel={hk.clearMem} /> recomeça.</li>
        </ol>
        <div className="row gap wrap">
          <button className="btn ghost" disabled={!est?.counts} onClick={() => startFrom(360 / est.counts)}>
            <RefreshCcw size={16} /> Começar pelo resultado das tentativas
          </button>
          <button className="btn ghost" disabled={!isPos(derived.increment)} onClick={() => startFrom(derived.increment)}>
            <RefreshCcw size={16} /> Começar pela sens do conversor
          </button>
          <button
            className="btn ghost"
            disabled={!isPos(parseNum(settings.measure.sensText))}
            onClick={() => startFrom(parseNum(settings.measure.sensText) * 0.022)}
            title="Chute inicial: escala Quake/Source"
          >
            <RefreshCcw size={16} /> Chute genérico
          </button>
        </div>
      </Card>

      {isPos(fine.guess) && (
        <Card title="Medição em andamento" icon={Target}>
          <div className="fine-grid">
            <div>
              <div className="stats">
                <Stat label="palpite atual" value={fmt(fine.guess, 7)} unit="°/contagem" accent />
                <Stat label="contagens por volta" value={fmt(counts360(fine.guess), 2)} />
                <Stat label="limite inferior" value={fine.bounds.lower ? fmt(fine.bounds.lower, 7) : '—'} />
                <Stat label="limite superior" value={fine.bounds.upper ? fmt(fine.bounds.upper, 7) : '—'} />
                <Stat label="incerteza" value={uncText} />
                <Stat label="voltas para notar erro" value={Number.isFinite(minCyc) ? minCyc : '—'} tip="Quantas voltas seguidas são necessárias para o próximo erro aparecer" />
              </div>
              <div className="row gap wrap">
                <button className="btn primary" disabled={repState.running} onClick={() => doTurn(1, { withCountdown: true })}>
                  <RotateCw size={16} /> 1 volta
                </button>
                <button className="btn primary" disabled={repState.running} onClick={() => doTurn(settings.rep.cycles, { withCountdown: true })}>
                  <Repeat size={16} /> {settings.rep.cycles} voltas
                </button>
                <button className="btn danger" onClick={stopTurn}>
                  <OctagonX size={16} /> Parar
                </button>
                {countdown > 0 && <span className="pill big">Girando em {countdown}…</span>}
                {repState.running && (
                  <span className="pill big">
                    Volta {repState.cycle}/{repState.cycles}
                  </span>
                )}
              </div>
              <div className="row gap wrap">
                <button className="btn warn" onClick={fineOvershoot}>
                  Passou do ponto
                </button>
                <button className="btn warn" onClick={fineUndershoot}>
                  Ficou antes
                </button>
                <button className="btn ghost" onClick={() => fineReset()}>
                  <RefreshCcw size={16} /> Recomeçar
                </button>
                <button className="icon-btn" title="Mover 1 contagem para a esquerda" onClick={() => api.jog(-1)}>
                  <ChevronLeft size={18} />
                </button>
                <button className="icon-btn" title="Mover 1 contagem para a direita" onClick={() => api.jog(1)}>
                  <ChevronRight size={18} />
                </button>
              </div>
              <p className="muted small">
                Pequenos “tremidinhos” de menos de 1 contagem são normais e se corrigem sozinhos. Só marque passou/faltou quando a diferença for clara (use as setas de 1
                contagem para conferir e depois volte).
              </p>
            </div>
            <ConvergenceChart history={fine.history} guess={fine.guess} />
          </div>
          <div className="row gap">
            <button className="btn ghost sm" disabled={!fine.history.length} onClick={exportCsv}>
              <Download size={14} /> Exportar histórico (CSV)
            </button>
          </div>
          <SaveResult result={result} uncertaintyText={Number.isFinite(unc) ? uncText : ''} />
        </Card>
      )}
    </>
  );
}

function ConvergenceChart({ history, guess }) {
  const pts = [...history.map((h) => h.guess), guess].filter(isPos);
  const W = 320;
  const H = 180;
  if (pts.length < 2) {
    return (
      <div className="chart empty">
        <span className="muted small">O gráfico de convergência aparece depois da primeira marcação.</span>
      </div>
    );
  }
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min || 1;
  const xy = pts.map((v, i) => [12 + (i * (W - 24)) / (pts.length - 1), 12 + (1 - (v - min) / span) * (H - 24)]);
  const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return (
    <div className="chart">
      <span className="chart-title">Convergência do palpite</span>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="lg" x1="0" x2="1">
            <stop offset="0" stopColor="var(--accent-2)" />
            <stop offset="1" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="url(#lg)" strokeWidth="2.5" strokeLinejoin="round" />
        {xy.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={i === xy.length - 1 ? 4.5 : 3} className={i === xy.length - 1 ? 'dot-last' : 'dot'} />
        ))}
      </svg>
      <div className="chart-axis">
        <span>{fmt(max, 6)}°</span>
        <span>{fmt(min, 6)}°</span>
      </div>
    </div>
  );
}
