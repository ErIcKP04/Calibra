// Chamadas nativas do Windows (user32.dll) via koffi.
// - SendInput: só usado pelo "giro automático" (opcional, desligado por padrão).
// - Raw Input: apenas LÊ o movimento do mouse que você faz com a mão (não envia nada a nenhum jogo).
// Nada aqui abre, lê ou altera a memória de outro processo.
const koffi = require('koffi');

const user32 = koffi.load('user32.dll');

const MOUSEINPUT = koffi.struct('MOUSEINPUT', {
  dx: 'int32',
  dy: 'int32',
  mouseData: 'uint32',
  dwFlags: 'uint32',
  time: 'uint32',
  dwExtraInfo: 'uintptr_t',
});
const INPUT = koffi.struct('INPUT', { type: 'uint32', mi: MOUSEINPUT });
const RAWINPUTDEVICE = koffi.struct('RAWINPUTDEVICE', {
  usUsagePage: 'uint16',
  usUsage: 'uint16',
  dwFlags: 'uint32',
  hwndTarget: 'uintptr_t',
});

const SendInput = user32.func('uint32 __stdcall SendInput(uint32 cInputs, INPUT *pInputs, int cbSize)');
const RegisterRawInputDevices = user32.func(
  'int __stdcall RegisterRawInputDevices(RAWINPUTDEVICE *pRawInputDevices, uint32 uiNumDevices, uint32 cbSize)'
);
const GetRawInputData = user32.func(
  'uint32 __stdcall GetRawInputData(uintptr_t hRawInput, uint32 uiCommand, _Out_ uint8_t *pData, _Inout_ uint32_t *pcbSize, uint32 cbSizeHeader)'
);

const INPUT_MOUSE = 0;
const MOUSEEVENTF_MOVE = 0x0001;
const RIDEV_REMOVE = 0x00000001;
const RIDEV_INPUTSINK = 0x00000100;
const RID_INPUT = 0x10000003;
const RIM_TYPEMOUSE = 0;
const MOUSE_MOVE_ABSOLUTE = 0x01;
const HEADER_SIZE = 24; // RAWINPUTHEADER em x64
const INPUT_SIZE = koffi.sizeof(INPUT);

function moveMouseRelative(dx, dy = 0) {
  return SendInput(1, { type: INPUT_MOUSE, mi: { dx: Math.round(dx), dy: Math.round(dy), mouseData: 0, dwFlags: MOUSEEVENTF_MOVE, time: 0, dwExtraInfo: 0 } }, INPUT_SIZE);
}

function registerRawMouse(hwnd) {
  return !!RegisterRawInputDevices({ usUsagePage: 0x01, usUsage: 0x02, dwFlags: RIDEV_INPUTSINK, hwndTarget: hwnd }, 1, koffi.sizeof(RAWINPUTDEVICE));
}

function unregisterRawMouse() {
  return !!RegisterRawInputDevices({ usUsagePage: 0x01, usUsage: 0x02, dwFlags: RIDEV_REMOVE, hwndTarget: 0 }, 1, koffi.sizeof(RAWINPUTDEVICE));
}

const rawBuf = Buffer.alloc(64);
/** Lê um WM_INPUT. Retorna {dx, dy, synthetic} ou null. */
function readRawMouse(lParamBuffer) {
  const handle = lParamBuffer.length >= 8 ? lParamBuffer.readBigUInt64LE(0) : BigInt(lParamBuffer.readUInt32LE(0));
  const size = [rawBuf.length];
  const n = GetRawInputData(handle, RID_INPUT, rawBuf, size, HEADER_SIZE);
  if (n === 0xffffffff || n < 44) return null;
  if (rawBuf.readUInt32LE(0) !== RIM_TYPEMOUSE) return null;
  const hDevice = rawBuf.readBigUInt64LE(8);
  const usFlags = rawBuf.readUInt16LE(24);
  if (usFlags & MOUSE_MOVE_ABSOLUTE) return null; // tablets/área de trabalho remota
  const dx = rawBuf.readInt32LE(36);
  const dy = rawBuf.readInt32LE(40);
  // hDevice = 0 => movimento sintético (ex.: do próprio giro automático). Ignoramos na gravação.
  return { dx, dy, synthetic: hDevice === 0n };
}

module.exports = { moveMouseRelative, registerRawMouse, unregisterRawMouse, readRawMouse };
