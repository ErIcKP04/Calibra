import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { allPresets, findPreset } from './lib/presets.js';
import { DEFAULT_HOTKEYS } from './lib/hotkeys.js';
import { isPos, parseNum, measurePartition, markOvershoot, markUndershoot } from './lib/math.js';
import { beepError, beepStart, beepStop } from './lib/beep.js';

const api = window.api;

export const DEFAULT_SETTINGS = {
  sourceId: 'cs2',
  sensText: '1',
  cpiText: '800',
  targetId: 'valorant',
  customPresets: [],
  lockPhysical: false,
  rep: { partition: 480, freq: 100, cycles: 22, countdown: 3 },
  autoInput: false,
  autoInputAck: false,
  hotkeys: DEFAULT_HOTKEYS,
  measure: {
    gameName: '',
    sensText: '1',
    method: 'ruler',
    attempts: [],
    fine: { guess: null, bounds: { lower: 0, upper: 0 }, history: [] },
  },
  welcomed: false,
};

function merge(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  const out = { ...base, ...saved };
  out.rep = { ...base.rep, ...(saved.rep || {}) };
  out.hotkeys = { ...base.hotkeys, ...(saved.hotkeys || {}) };
  out.measure = { ...base.measure, ...(saved.measure || {}) };
  out.measure.fine = { ...base.measure.fine, ...((saved.measure || {}).fine || {}) };
  return out;
}

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [page, setPage] = useState('converter');
  const [info, setInfo] = useState({ nativeOk: true });
  const [hotkeyFailures, setHotkeyFailures] = useState([]);
  const [repState, setRepState] = useState({ running: false, cycle: 0, cycles: 0 });
  const [countdown, setCountdown] = useState(0);
  const [recording, setRecording] = useState(null); // null | 'record' | 'calibrate'
  const [live, setLive] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState(null);

  // ---------- carregar / salvar
  useEffect(() => {
    (async () => {
      const [saved, inf] = await Promise.all([api?.loadSettings?.(), api?.info?.()]);
      setSettings(merge(DEFAULT_SETTINGS, saved));
      if (inf) setInfo(inf);
    })();
  }, []);

  useEffect(() => {
    if (!settings) return;
    const t = setTimeout(() => api?.saveSettings?.(settings), 300);
    return () => clearTimeout(t);
  }, [settings]);

  const update = useCallback((patch) => setSettings((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })), []);
  const updateMeasure = useCallback(
    (patch) => setSettings((s) => ({ ...s, measure: { ...s.measure, ...(typeof patch === 'function' ? patch(s.measure) : patch) } })),
    []
  );

  const notify = useCallback((text, kind = 'ok') => {
    setToast({ text, kind, id: Date.now() });
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // ---------- valores derivados
  const derived = useMemo(() => {
    if (!settings) return null;
    const presets = allPresets(settings.customPresets);
    const source = findPreset(settings.sourceId, settings.customPresets);
    const target = findPreset(settings.targetId, settings.customPresets);
    const sens = parseNum(settings.sensText);
    const cpi = parseNum(settings.cpiText);
    const increment = isPos(sens) ? sens * source.yaw : NaN;
    return { presets, source, target, sens, cpi, increment, valid: isPos(increment) && isPos(cpi) };
  }, [settings]);

  const setIncrement = useCallback(
    (inc) => {
      if (!isPos(inc)) return;
      setSettings((s) => {
        const src = findPreset(s.sourceId, s.customPresets);
        return { ...s, sensText: String(Number((inc / src.yaw).toPrecision(10))) };
      });
    },
    []
  );

  const setCpi = useCallback((text) => {
    setSettings((s) => {
      const next = { ...s, cpiText: text };
      const oldCpi = parseNum(s.cpiText);
      const newCpi = parseNum(text);
      if (s.lockPhysical && isPos(oldCpi) && isPos(newCpi)) {
        const sens = parseNum(s.sensText);
        if (isPos(sens)) next.sensText = String(Number(((sens * oldCpi) / newCpi).toPrecision(10)));
      }
      return next;
    });
  }, []);

  const addCustomPreset = useCallback((name, yaw, extra = {}) => {
    const id = 'custom_' + Date.now().toString(36);
    setSettings((s) => ({ ...s, customPresets: [...s.customPresets, { id, name, yaw, ...extra }] }));
    return id;
  }, []);

  // ---------- atalhos globais
  useEffect(() => {
    if (!settings || !api) return;
    api.applyHotkeys(settings.hotkeys, settings.autoInput && settings.autoInputAck).then((r) => setHotkeyFailures(r?.failed || []));
  }, [settings?.hotkeys, settings?.autoInput, settings?.autoInputAck]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!api) return;
    const offRep = api.onRepeaterState((st) => setRepState((p) => ({ ...p, ...st })));
    const offRaw = api.onRawUpdate((u) => setLive({ x: u.x, y: u.y }));
    return () => {
      offRep();
      offRaw();
    };
  }, []);

  // ---------- giro automático
  const latest = useRef({});
  const fineActive = page === 'measure' && settings?.measure.method === 'fine';
  latest.current = { settings, derived, fineActive, recording, repState, page };

  const repeaterTarget = useCallback(() => {
    const { settings: s, derived: d, fineActive: fa } = latest.current;
    const delayMs = 1000 / s.rep.freq;
    if (fa && isPos(s.measure.fine.guess)) {
      return {
        increment: s.measure.fine.guess,
        partition: measurePartition(s.rep.partition, s.measure.fine.guess, s.measure.fine.bounds, delayMs),
        delayMs,
        label: 'palpite do ajuste fino',
      };
    }
    return { increment: d.increment, partition: s.rep.partition, delayMs, label: `${d.source.name} · sens ${s.sensText}` };
  }, []);

  const countdownTimer = useRef(null);
  const doTurn = useCallback(
    async (cycles, { withCountdown = false } = {}) => {
      const s = latest.current.settings;
      if (!s.autoInput || !s.autoInputAck) {
        beepError();
        return;
      }
      const t = repeaterTarget();
      if (!isPos(t.increment)) {
        notify('Preencha uma sensibilidade válida primeiro.', 'warn');
        return;
      }
      const go = () => api.turn({ cycles, increment: t.increment, partition: t.partition, delayMs: t.delayMs });
      const secs = withCountdown ? s.rep.countdown : 0;
      if (secs > 0) {
        let left = secs;
        setCountdown(left);
        clearInterval(countdownTimer.current);
        countdownTimer.current = setInterval(() => {
          left -= 1;
          setCountdown(left);
          if (left <= 0) {
            clearInterval(countdownTimer.current);
            go();
          }
        }, 1000);
      } else go();
    },
    [repeaterTarget, notify]
  );

  const stopTurn = useCallback(() => {
    clearInterval(countdownTimer.current);
    setCountdown(0);
    api?.stop();
  }, []);

  // ---------- ajuste fino
  const fineOvershoot = useCallback(() => {
    updateMeasure((m) => {
      if (!isPos(m.fine.guess)) return {};
      const r = markOvershoot(m.fine.guess, m.fine.bounds);
      return { fine: { guess: r.guess, bounds: r.bounds, history: [...m.fine.history, { guess: m.fine.guess, mark: 'passou', ...r.bounds }] } };
    });
  }, [updateMeasure]);
  const fineUndershoot = useCallback(() => {
    updateMeasure((m) => {
      if (!isPos(m.fine.guess)) return {};
      const r = markUndershoot(m.fine.guess, m.fine.bounds);
      return { fine: { guess: r.guess, bounds: r.bounds, history: [...m.fine.history, { guess: m.fine.guess, mark: 'faltou', ...r.bounds }] } };
    });
  }, [updateMeasure]);
  const fineReset = useCallback(
    (guess) => {
      api?.stop();
      updateMeasure((m) => ({ fine: { guess: guess ?? m.fine.guess, bounds: { lower: 0, upper: 0 }, history: [] } }));
    },
    [updateMeasure]
  );

  // ---------- gravação (Raw Input: só leitura do seu mouse)
  const startRaw = useCallback(
    async (mode) => {
      const r = await api?.rawStart(mode);
      if (!r?.ok) {
        notify('Não foi possível ler o mouse neste PC.', 'warn');
        return false;
      }
      setLive({ x: 0, y: 0 });
      setRecording(mode);
      return true;
    },
    [notify]
  );
  const stopRaw = useCallback(async () => {
    const r = await api?.rawStop();
    setRecording(null);
    return r || { x: 0, y: 0 };
  }, []);

  const addAttempt = useCallback(
    (counts, source, tag = 'exact') => {
      if (!isPos(counts)) return;
      updateMeasure((m) => ({ attempts: [...m.attempts, { id: Date.now(), counts, source, tag }] }));
    },
    [updateMeasure]
  );

  const toggleRecord = useCallback(
    async (fromHotkey = false) => {
      const { recording: rec } = latest.current;
      if (rec === 'calibrate') return;
      if (rec === 'record') {
        const r = await stopRaw();
        const counts = Math.abs(r.x);
        if (counts > 0) {
          addAttempt(counts, 'mouse');
          if (fromHotkey) beepStop();
          else notify(`Gravado: ${counts} contagens em uma volta.`);
        } else if (fromHotkey) beepError();
      } else {
        setPage('measure');
        updateMeasure((m) => (m.method === 'ruler' ? { method: 'record' } : {}));
        const ok = await startRaw('record');
        if (ok && fromHotkey) beepStart();
      }
    },
    [stopRaw, startRaw, addAttempt, notify, updateMeasure]
  );

  // ---------- roteamento dos atalhos
  useEffect(() => {
    if (!api) return;
    return api.onHotkey((action) => {
      const { settings: s, fineActive: fa } = latest.current;
      switch (action) {
        case 'toggleRec':
          toggleRecord(true);
          break;
        case 'turnOnce':
          doTurn(1);
          break;
        case 'turnMany':
          doTurn(s.rep.cycles);
          break;
        case 'stop':
          stopTurn();
          break;
        case 'jogRight':
          api.jog(1);
          break;
        case 'jogLeft':
          api.jog(-1);
          break;
        case 'lessTurn':
          if (fa) fineOvershoot();
          else beepError();
          break;
        case 'moreTurn':
          if (fa) fineUndershoot();
          else beepError();
          break;
        case 'clearMem':
          if (fa) fineReset();
          else beepError();
          break;
        default:
      }
    });
  }, [toggleRecord, doTurn, stopTurn, fineOvershoot, fineUndershoot, fineReset]);

  if (!settings || !derived) return <div className="boot">Carregando…</div>;

  const value = {
    settings,
    update,
    updateMeasure,
    derived,
    setIncrement,
    setCpi,
    addCustomPreset,
    page,
    setPage,
    info,
    hotkeyFailures,
    repState,
    countdown,
    doTurn,
    stopTurn,
    repeaterTarget,
    fineOvershoot,
    fineUndershoot,
    fineReset,
    recording,
    live,
    startRaw,
    stopRaw,
    toggleRecord,
    addAttempt,
    notify,
    toast,
    api,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
