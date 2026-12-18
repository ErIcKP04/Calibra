// Limpa a pasta release/.
//   --all  apaga tudo (antes do build)
//   padrão deixa só os executáveis (depois do build)
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'release');
const all = process.argv.includes('--all');
if (fs.existsSync(dir)) {
  for (const name of fs.readdirSync(dir)) {
    if (all || !name.endsWith('.exe')) fs.rmSync(path.join(dir, name), { recursive: true, force: true });
  }
  if (!all) console.log('release/:', fs.readdirSync(dir).join(' | '));
}
