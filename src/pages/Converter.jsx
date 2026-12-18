import { useMemo, useState } from 'react';
import { ArrowRight, Gauge, Gamepad2, Crosshair, MousePointer2, Search, ArrowLeftRight, Ruler } from 'lucide-react';
import { useApp } from '../AppState.jsx';
import { Card, CopyButton, Field, GameSelect, Notice, Stat, Toggle } from '../components/ui.jsx';
import CalibrateCpi from '../components/CalibrateCpi.jsx';
import { cm360, counts360, degPerMm, fmt, in360, incFromCm360, isPos, mpi, parseNum } from '../lib/math.js';

export default function Converter() {
  const { settings, update, derived, setCpi, setIncrement, setPage } = useApp();
  const { presets, source, target, sens, cpi, increment, valid } = derived;
  const [calib, setCalib] = useState(false);
  const [q, setQ] = useState('');
  const [cmDraft, setCmDraft] = useState(null);

  const targetSens = valid ? increment / target.yaw : NaN;
  const cm = valid ? cm360(increment, cpi) : NaN;

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return presets.filter((p) => p.group !== 'Unidades' && (!term || (p.name + ' ' + (p.tags || '')).toLowerCase().includes(term)));
  }, [presets, q]);

  const shareText = valid
    ? `Minha sens: ${fmt(degPerMm(increment, cpi), 3)}°/mm (${fmt(cm, 2)} cm/360°) a ${Math.round(cpi)} CPI, ${source.name} ${settings.sensText}`
    : '';

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Converter sensibilidade</h1>
          <p className="muted">Escolha o jogo de onde você vem, digite a sens e veja o valor equivalente em qualquer outro jogo.</p>
        </div>
      </div>

      <div className="convert-grid">
        <Card title="De onde você vem" icon={Gamepad2} subtitle="Jogo e sensibilidade que você já usa">
          <GameSelect label="Jogo" value={settings.sourceId} presets={presets} onChange={(id) => update({ sourceId: id })} />
          <Field label="Sensibilidade nesse jogo" value={settings.sensText} onChange={(v) => update({ sensText: v })} invalid={!isPos(sens)} big />
          <div className="row gap end">
            <Field
              label="CPI / DPI do mouse"
              value={settings.cpiText}
              onChange={setCpi}
              invalid={!isPos(cpi)}
              hint="Só influencia os valores em cm. A conversão entre jogos não depende dele."
            />
            <button className="btn ghost" onClick={() => setCalib(true)} title="Medir o CPI real do mouse">
              <MousePointer2 size={16} /> Medir CPI
            </button>
          </div>
          <Toggle
            checked={settings.lockPhysical}
            onChange={(v) => update({ lockPhysical: v })}
            label="Manter a mesma sensação ao mudar o CPI"
            hint="Se ligado, ao trocar o CPI o app ajusta a sens para o cm/360° continuar igual."
          />
          {source.check && (
            <Notice kind="warn">Este valor de jogo pode mudar entre versões. Se puder, confirme medindo na aba “Medir”.</Notice>
          )}
        </Card>

        <div className="convert-arrow">
          <button
            className="icon-btn round"
            title="Inverter origem e destino"
            onClick={() => valid && update({ sourceId: settings.targetId, targetId: settings.sourceId, sensText: String(Number(targetSens.toPrecision(8))) })}
          >
            <ArrowLeftRight size={18} />
          </button>
        </div>

        <Card title="Para onde vai" icon={Crosshair} subtitle="Jogo novo">
          <GameSelect label="Jogo" value={settings.targetId} presets={presets} onChange={(id) => update({ targetId: id })} />
          <div className="result">
            <span className="result-label">Use esta sensibilidade</span>
            <span className="result-value">{valid ? fmt(targetSens, 4) : '—'}</span>
            {valid && <CopyButton text={fmt(targetSens, 6)} />}
          </div>
          {target.check && <Notice kind="warn">Valor de jogo a confirmar. Se a volta não bater, meça na aba “Medir”.</Notice>}
          <p className="muted small">
            Se o jogo não aceitar tantas casas decimais, arredonde. Para conferir no jogo, use a aba <a onClick={() => setPage('measure')}>Medir</a> ou o{' '}
            <a onClick={() => setPage('repeater')}>Giro automático</a>.
          </p>
        </Card>
      </div>

      <Card
        title="Sua sensibilidade física"
        icon={Gauge}
        subtitle="O que vale de verdade: quanto você arrasta o mouse para girar"
        actions={valid && <CopyButton text={shareText} label="Compartilhar" />}
      >
        <div className="stats">
          <div className="stat accent editable">
            <span className="stat-label">cm por volta de 360°</span>
            <span className="stat-edit">
              <input
                value={cmDraft ?? (valid ? fmt(cm, 2) : '')}
                onChange={(e) => setCmDraft(e.target.value)}
                onFocus={() => setCmDraft(valid ? fmt(cm, 3) : '')}
                onBlur={() => {
                  const v = parseNum(cmDraft);
                  if (isPos(v) && isPos(cpi)) setIncrement(incFromCm360(v, cpi));
                  setCmDraft(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              />
              <small>cm</small>
            </span>
          </div>
          <Stat label="polegadas por 360°" value={valid ? fmt(in360(increment, cpi), 2) : '—'} unit="in" />
          <Stat label="graus por mm" value={valid ? fmt(degPerMm(increment, cpi), 3) : '—'} unit="°/mm" />
          <Stat label="contagens por 360°" value={valid ? fmt(counts360(increment), 1) : '—'} tip="Quantos “pontinhos” do mouse para dar uma volta" />
          <Stat label="graus por contagem" value={valid ? fmt(increment, 6) : '—'} unit="°" tip="O menor giro possível com essa configuração" />
          <Stat label="MPI" value={valid ? fmt(mpi(increment, cpi), 2) : '—'} tip="Minutos de arco por polegada" />
        </div>
        <p className="muted small">
          <Ruler size={13} /> Dica: você pode digitar o cm/360° direto ali em cima. O app calcula a sens do jogo de origem para chegar nele.
        </p>
      </Card>

      <Card
        title="Todos os jogos"
        icon={ArrowRight}
        subtitle="A mesma sensação em cada jogo da lista"
        actions={
          <div className="search-inline">
            <Search size={15} />
            <input placeholder="Filtrar…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        }
      >
        <div className="table">
          {rows.map((p) => (
            <div className={`trow ${p.id === settings.targetId ? 'active' : ''}`} key={p.id} onClick={() => update({ targetId: p.id })}>
              <span className="tname">
                {p.name}
                {p.custom && <span className="pill">medido</span>}
                {p.check && <span className="pill warn">confirmar</span>}
              </span>
              <span className="tval">{valid ? fmt(increment / p.yaw, 4) : '—'}</span>
              <span onClick={(e) => e.stopPropagation()}>{valid && <CopyButton small label="" text={fmt(increment / p.yaw, 6)} />}</span>
            </div>
          ))}
        </div>
      </Card>

      {calib && <CalibrateCpi onClose={() => setCalib(false)} />}
    </div>
  );
}
