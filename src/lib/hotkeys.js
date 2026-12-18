export const DEFAULT_HOTKEYS = {
  turnOnce: 'Alt+Backspace',
  turnMany: 'Alt+Shift+Backspace',
  stop: 'Alt+\\',
  lessTurn: 'Alt+-',
  moreTurn: 'Alt+=',
  clearMem: 'Alt+0',
  jogRight: 'Alt+.',
  jogLeft: 'Alt+,',
  toggleRec: 'Alt+/',
};

export const HOTKEY_LABELS = {
  toggleRec: { name: 'Gravar / parar gravação do giro', safe: true },
  turnOnce: { name: 'Girar 1 volta (automático)' },
  turnMany: { name: 'Girar várias voltas (automático)' },
  stop: { name: 'Parar o giro' },
  lessTurn: { name: 'Ajuste fino: o giro PASSOU do ponto' },
  moreTurn: { name: 'Ajuste fino: o giro FICOU ANTES do ponto' },
  clearMem: { name: 'Ajuste fino: recomeçar' },
  jogRight: { name: 'Mover 1 contagem para a direita' },
  jogLeft: { name: 'Mover 1 contagem para a esquerda' },
};

const CODE_MAP = {
  Backspace: 'Backspace',
  Backslash: '\\',
  IntlBackslash: '\\',
  Minus: '-',
  Equal: '=',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Backquote: '`',
  Space: 'Space',
  Tab: 'Tab',
  Enter: 'Enter',
  Insert: 'Insert',
  Delete: 'Delete',
  Home: 'Home',
  End: 'End',
  PageUp: 'PageUp',
  PageDown: 'PageDown',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  NumpadAdd: 'numadd',
  NumpadSubtract: 'numsub',
  NumpadMultiply: 'nummult',
  NumpadDivide: 'numdiv',
  NumpadDecimal: 'numdec',
};

/** Converte um evento de teclado em atalho do Electron (ex.: "Alt+Shift+Backspace"). */
export function eventToAccelerator(e) {
  const code = e.code;
  if (['AltLeft', 'AltRight', 'ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 'MetaLeft', 'MetaRight'].includes(code)) return null;
  let key = null;
  if (/^Key[A-Z]$/.test(code)) key = code.slice(3);
  else if (/^Digit\d$/.test(code)) key = code.slice(5);
  else if (/^Numpad\d$/.test(code)) key = 'num' + code.slice(6);
  else if (/^F\d{1,2}$/.test(code)) key = code;
  else key = CODE_MAP[code] || null;
  if (!key) return null;
  const mods = [];
  if (e.ctrlKey) mods.push('Ctrl');
  if (e.altKey) mods.push('Alt');
  if (e.shiftKey) mods.push('Shift');
  if (e.metaKey) mods.push('Super');
  return [...mods, key].join('+');
}

export function prettyAccelerator(acc) {
  if (!acc) return '—';
  return acc
    .split('+')
    .map((k) => ({ Ctrl: 'Ctrl', Alt: 'Alt', Shift: 'Shift', Super: 'Win', Backspace: '⌫ Backspace' }[k] || (k === '' ? '+' : k)))
    .filter(Boolean);
}
