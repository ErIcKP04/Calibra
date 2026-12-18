// "yaw" = quantos graus o jogo gira por contagem do mouse com sensibilidade 1.
// Valores da comunidade e do Sensitivity Matcher original. Os marcados com `check: true`
// podem variar com a versão/configuração do jogo: confirme com a aba "Medir" se puder.
const RAD = 180 / Math.PI;

export const BUILTIN_PRESETS = [
  { id: 'cs2', name: 'Counter-Strike 2 / CS:GO', yaw: 0.022, group: 'Jogos', tags: 'cs counter strike source' },
  { id: 'valorant', name: 'Valorant', yaw: 0.07, group: 'Jogos', tags: 'valo riot' },
  { id: 'apex', name: 'Apex Legends', yaw: 0.022, group: 'Jogos', tags: 'apex source' },
  { id: 'overwatch', name: 'Overwatch 2', yaw: 0.0066, group: 'Jogos', tags: 'ow blizzard' },
  { id: 'fortnite_slider', name: 'Fortnite (barra do jogo)', yaw: 0.5555, group: 'Jogos', tags: 'fn epic' },
  { id: 'fortnite_config', name: 'Fortnite (arquivo de config)', yaw: 2.222, group: 'Jogos', tags: 'fn epic ini' },
  { id: 'cod', name: 'Call of Duty (MW / Warzone)', yaw: 0.0066, group: 'Jogos', tags: 'cod warzone', check: true },
  { id: 'marvel_rivals', name: 'Marvel Rivals', yaw: 0.0175, group: 'Jogos', tags: 'marvel', check: true },
  { id: 'r6', name: 'Rainbow Six / Reflex (valor bruto)', yaw: 0.0001 * RAD, group: 'Jogos', tags: 'r6 siege reflex', check: true },
  { id: 'tf2', name: 'Team Fortress 2', yaw: 0.022, group: 'Jogos', tags: 'tf2 source' },
  { id: 'titanfall2', name: 'Titanfall 2', yaw: 0.022, group: 'Jogos', tags: 'titanfall source' },
  { id: 'quake', name: 'Quake (Live / Champions)', yaw: 0.022, group: 'Jogos', tags: 'quake' },
  { id: 'source', name: 'Outros jogos Source (Half-Life, L4D, GMod)', yaw: 0.022, group: 'Jogos', tags: 'source half life left 4 dead garry' },
  { id: 'kovaaks', name: "KovaaK's (escala Quake/Source)", yaw: 0.022, group: 'Treino de mira', tags: 'kovaak aim trainer' },
  { id: 'aimlab', name: 'Aim Lab (escala CS:GO)', yaw: 0.022, group: 'Treino de mira', tags: 'aimlab aim trainer' },
  { id: 'diabotical', name: 'Diabotical', yaw: 1 / 60, group: 'Jogos', tags: 'diabotical' },
  { id: 'qcde', name: 'QCDE', yaw: 0.0439453125, group: 'Jogos', tags: 'qcde doom' },
  { id: 'battalion', name: 'Battalion 1944', yaw: 0.0175, group: 'Jogos', tags: 'battalion' },
  { id: 'sandstorm', name: 'Insurgency: Sandstorm', yaw: 0.14, group: 'Jogos', tags: 'insurgency' },
  { id: 'unit_deg', name: 'Graus por contagem (°)', yaw: 1, group: 'Unidades', tags: 'deg grau' },
  { id: 'unit_mrad', name: 'Miliradianos (mrad)', yaw: 0.001 * RAD, group: 'Unidades', tags: 'mrad' },
  { id: 'unit_arcmin', name: 'Minutos de arco (arcmin)', yaw: 1 / 60, group: 'Unidades', tags: 'arcmin minuto' },
];

export function allPresets(customPresets = []) {
  return [
    ...BUILTIN_PRESETS,
    ...customPresets.map((p) => ({ ...p, group: 'Seus jogos medidos', custom: true })),
  ];
}

export function findPreset(id, customPresets = []) {
  return allPresets(customPresets).find((p) => p.id === id) || BUILTIN_PRESETS[0];
}
