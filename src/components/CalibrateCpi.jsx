import { useState } from 'react';
import { MousePointer2, Ruler } from 'lucide-react';
import { useApp } from '../AppState.jsx';
import { Field, Modal, Notice } from './ui.jsx';
import { isPos, parseNum } from '../lib/math.js';

export default function CalibrateCpi({ onClose }) {
  const { recording, live, startRaw, stopRaw, setCpi, notify } = useApp();
  const [distText, setDistText] = useState('10');
  const [result, setResult] = useState(null);
  const dist = parseNum(distText);
  const active = recording === 'calibrate';
  const liveCounts = Math.hypot(live.x, live.y);

  const toggle = async () => {
    if (active) {
      const r = await stopRaw();
      const counts = Math.hypot(r.x, r.y);
      if (counts > 0 && isPos(dist)) setResult({ counts, cpi: counts / (dist / 2.54) });
    } else {
      setResult(null);
      await startRaw('calibrate');
    }
  };

  const close = async () => {
    if (active) await stopRaw();
    onClose();
  };

  return (
    <Modal
      title="Descobrir o CPI (DPI) real do seu mouse"
      onClose={close}
      footer={
        <>
          <button className="btn ghost" onClick={close}>
            Cancelar
          </button>
          <button
            className="btn primary"
            disabled={!result}
            onClick={() => {
              setCpi(String(Math.round(result.cpi)));
              notify(`CPI ajustado para ${Math.round(result.cpi)}.`);
              onClose();
            }}
          >
            Usar {result ? Math.round(result.cpi) : ''} CPI
          </button>
        </>
      }
    >
      <p className="muted">
        O DPI escrito na caixa do mouse nem sempre é o real. Aqui você mede: o app só <b>conta</b> o movimento do mouse, não mexe em nada.
      </p>
      <ol className="steps">
        <li>Coloque uma régua ou fita métrica na mesa, ao lado do mouse.</li>
        <li>Escolha a distância que vai arrastar (quanto maior, mais preciso).</li>
        <li>Clique em <b>Começar</b>, arraste o mouse em linha reta exatamente essa distância e clique em <b>Parar</b> (ou aperte Espaço).</li>
      </ol>
      <div className="row gap">
        <Field label="Distância que vou arrastar" suffix="cm" value={distText} onChange={setDistText} invalid={!isPos(dist)} />
        <div className="field">
          <span className="field-label">&nbsp;</span>
          <button
            className={`btn ${active ? 'danger' : 'primary'} wide`}
            onKeyDown={(e) => e.key === ' ' && e.preventDefault()}
            onKeyUp={(e) => e.key === ' ' && active && toggle()}
            onClick={toggle}
            disabled={!isPos(dist)}
          >
            {active ? <Ruler size={16} /> : <MousePointer2 size={16} />}
            {active ? 'Parar' : 'Começar'}
          </button>
        </div>
      </div>
      {active && (
        <div className="live-box">
          <span className="pulse" /> Contando… <b>{Math.round(liveCounts)}</b> contagens ≈ <b>{isPos(dist) ? Math.round(liveCounts / (dist / 2.54)) : '—'}</b> CPI
        </div>
      )}
      {result && (
        <Notice kind="ok" title={`Resultado: ${Math.round(result.cpi)} CPI`}>
          Você moveu {Math.round(result.counts)} contagens em {dist} cm. Repita 2 ou 3 vezes para conferir; valores próximos de 400, 800, 1600 etc. são normais.
        </Notice>
      )}
    </Modal>
  );
}
