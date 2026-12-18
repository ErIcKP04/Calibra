<div align="center">

<img src="docs/logo.png" width="112" alt="Logo" />

# Calibra

**Leve a sua mira de um jogo para outro sem reaprender nada.**
Conversor de sensibilidade para Windows: converte e combina a sensibilidade do mouse entre jogos de tiro, com medição manual e segura do cm/360°.

[![Baixar](https://img.shields.io/badge/baixar-Windows-0ea5e9?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/ErIcKP04/Calibra/releases/latest)
&nbsp;
![Licença GPL-3.0](https://img.shields.io/badge/licen%C3%A7a-GPL--3.0-8b5cf6?style=for-the-badge)
&nbsp;
![Plataforma](https://img.shields.io/badge/Windows-10%20%7C%2011-334155?style=for-the-badge)

[English version](README.en.md)

<img src="docs/screenshots/conversor.png" width="860" alt="Tela do conversor" />

</div>

---

## Sumário

- [Por que usar](#por-que-usar)
- [Download e instalação](#download-e-instalação)
- [Como usar em 1 minuto](#como-usar-em-1-minuto)
- [Funcionalidades](#funcionalidades)
- [Segurança e anti-cheat](#segurança-e-anti-cheat)
- [Jogos incluídos](#jogos-incluídos)
- [Perguntas frequentes](#perguntas-frequentes)
- [Para desenvolvedores](#para-desenvolvedores)
- [Créditos e licença](#créditos-e-licença)

## Por que usar

Cada jogo usa uma escala própria de sensibilidade: **sens 1 no CS2 não é igual a sens 1 no Valorant**. O Calibra mantém igual o que realmente importa, a distância que você arrasta o mouse para dar uma volta de 360°. Assim sua memória muscular funciona em qualquer jogo.

- Interface moderna, em português, com um **guia passo a passo** dentro do próprio app.
- Todas as funções do clássico Sensitivity Matcher, mais **medição manual** para jogos que não aceitam movimento automático.
- **Modo seguro por padrão**: o app nunca abre, lê ou altera o jogo.

## Download e instalação

1. Vá em **[Releases](https://github.com/ErIcKP04/Calibra/releases/latest)** e baixe um dos arquivos:
   - `Calibra-x.y.z-portatil.exe`: não precisa instalar, é só abrir.
   - `Calibra-x.y.z-instalador.exe`: instala e cria atalho na área de trabalho.
2. Abra o arquivo. Se o Windows mostrar “O Windows protegeu o computador” (o app ainda não tem assinatura digital paga), clique em **Mais informações → Executar assim mesmo**.

Requisitos: Windows 10 ou 11 (64 bits).

## Como usar em 1 minuto

1. Na tela **Converter**, escolha o jogo que você já joga e digite a sua sens.
2. Escolha o jogo novo em **Para onde vai**.
3. Coloque no jogo novo o número que aparecer. Pronto!

O jogo não está na lista? Use a tela **Medir** (veja abaixo). Dúvidas? Abra a tela **Guia** dentro do app.

## Funcionalidades

| | |
|---|---|
| **Conversor** | Converte a sens entre qualquer par de jogos, mostra a tabela com todos os jogos de uma vez e copia valores com um clique. |
| **Sensibilidade física** | cm/360°, polegadas/360°, graus/mm, MPI, contagens por volta e graus por contagem. Dá para digitar o cm/360° direto. |
| **Medir com régua** | 100% manual: arraste o mouse ao longo de uma régua até dar uma volta e digite os cm. |
| **Medir gravando o mouse** | Aperte `Alt` `/`, gire com a mão, aperte de novo. O app apenas conta o movimento do seu mouse (não envia nada ao jogo). Marque tentativas como *exata*, *passou* ou *faltou* para cercar o valor certo. |
| **Calibrar CPI** | Descobre o DPI real do mouse arrastando uma distância conhecida. |
| **Trava de sensação** | Ao trocar o CPI, ajusta a sens para o cm/360° continuar igual. |
| **Jogos medidos** | Salve os jogos que você mediu e use no conversor como qualquer outro. |
| **Giro automático** *(opcional)* | Gira exatamente 360° (ou várias voltas) para conferir a sens no jogo novo, guardando o resto de ângulo entre voltas para não acumular erro. |
| **Ajuste fino** *(opcional)* | Medição de alta precisão por bissecção: você diz se a volta passou ou faltou e o erro cai pela metade a cada resposta. Com gráfico e exportação em CSV. |
| **Atalhos globais** | Funcionam com o jogo aberto e podem ser trocados em Ajustes. |

<details>
<summary><b>Mais telas</b></summary>

| Medir | Giro automático |
|---|---|
| <img src="docs/screenshots/medir.png" alt="Medir" /> | <img src="docs/screenshots/giro-automatico.png" alt="Giro automático" /> |
| **Guia** | **Ajustes** |
| <img src="docs/screenshots/guia.png" alt="Guia" /> | <img src="docs/screenshots/ajustes.png" alt="Ajustes" /> |

</details>

### Atalhos padrão

| Atalho | Ação |
|---|---|
| `Alt` `/` | Gravar / parar gravação do giro (seguro) |
| `Alt` `Backspace` | Girar 1 volta |
| `Alt` `Shift` `Backspace` | Girar várias voltas |
| `Alt` `\` | Parar o giro |
| `Alt` `-` / `Alt` `=` | Ajuste fino: passou / ficou antes |
| `Alt` `0` | Ajuste fino: recomeçar |
| `Alt` `,` / `Alt` `.` | Mover 1 contagem para esquerda / direita |

Os atalhos do giro automático só ficam ativos quando ele está ligado.

## Segurança e anti-cheat

O app **nunca** abre, lê memória, injeta código ou modifica arquivos de jogos. Ele é um programa separado, como uma calculadora.

| Função | Risco |
|---|---|
| Converter, medir com régua, gravar o mouse, calibrar CPI | **Seguro.** Só faz contas e lê o seu mouse, como qualquer programa comum. |
| Atalhos de teclado | **Seguro.** Usa o recurso padrão do Windows (o mesmo de Discord e OBS). |
| Giro automático e ajuste fino | **Atenção.** Envia movimento de mouse simulado. Alguns anti-cheats (Vanguard, FACEIT, ESEA, EasyAntiCheat, BattlEye…) podem detectar isso. Vem **desligado** e só liga depois de você ler o aviso. Use em jogos sem anti-cheat, modos offline/treino ou aim trainers. |

> Nenhuma ferramenta pode garantir risco zero com input simulado. Nos jogos competitivos, use os métodos manuais.

## Jogos incluídos

CS2 / CS:GO, Valorant, Apex Legends, Overwatch 2, Fortnite (barra e arquivo de config), Call of Duty (MW / Warzone)\*, Marvel Rivals\*, Rainbow Six / Reflex\*, Team Fortress 2, Titanfall 2, Quake, outros jogos Source, KovaaK's, Aim Lab, Diabotical, QCDE, Battalion 1944, Insurgency: Sandstorm, além das unidades graus, mrad e arcmin.

\* Valor a confirmar: pode mudar entre versões do jogo. Se medir e encontrar o valor exato, [abra um pedido](https://github.com/ErIcKP04/Calibra/issues/new/choose) para atualizarmos a lista.

## Perguntas frequentes

<details>
<summary><b>O resultado tem muitas casas decimais. E agora?</b></summary>
Coloque o valor mais próximo que o jogo aceitar. Se o jogo só tem uma barra, chegue o mais perto possível e confira com uma medição.
</details>

<details>
<summary><b>Converte a sensibilidade de mira (ADS / zoom)?</b></summary>
Não. O app combina o giro normal (sem mirar). A sens de mira depende do campo de visão de cada jogo.
</details>

<details>
<summary><b>Minhas medidas com régua dão diferentes.</b></summary>
É normal (mão humana). Faça várias tentativas: o app calcula a média e mostra a precisão. Desligue a aceleração do mouse no Windows (“Aumentar precisão do ponteiro”) e no jogo.
</details>

<details>
<summary><b>Um atalho não funciona.</b></summary>
Outro programa pode estar usando a mesma combinação. Troque em <b>Ajustes</b>.
</details>

<details>
<summary><b>Onde ficam minhas configurações?</b></summary>
Em <code>%APPDATA%\Calibra\settings.json</code>. O caminho exato aparece em Ajustes → Sobre.
</details>

## Para desenvolvedores

Feito com **Electron**, **React** (Vite) e **koffi** (chamadas ao `user32.dll` do Windows: Raw Input para ler o mouse e `SendInput` para o giro automático).

```bash
npm install
npm start        # compila a interface e abre o app
npm run dist     # gera os executáveis em release/
```

> Se o `npm install` não baixar o Electron (npm 11+ não roda scripts de instalação por padrão), rode `node node_modules/electron/install.js`.

### Estrutura

```
assets/              ícone do app
electron/            processo principal: janela, atalhos, leitura do mouse, giro automático
  main.cjs
  native.cjs         chamadas ao Windows (Raw Input / SendInput)
  preload.cjs        ponte segura entre a interface e o Windows
  dev-snapshots.cjs  capturas de tela automáticas (só desenvolvimento)
src/                 interface React
  pages/             Converter, Medir, Giro automático, Guia, Ajustes
  lib/               fórmulas, lista de jogos, atalhos
scripts/             utilitários de build
docs/                imagens do README
```

### Publicar uma versão

1. Atualize a versão em `package.json` e o [CHANGELOG](CHANGELOG.md).
2. Crie e envie uma tag: `git tag v1.0.1 && git push origin v1.0.1`.
3. O GitHub Actions compila os executáveis e cria a Release automaticamente.

Quer ajudar? Veja o [guia de contribuição](CONTRIBUTING.md).

## Créditos e licença

Inspirado no **[Sensitivity Matcher](https://github.com/KovaaK/SensitivityMatcher)**, de KovaaK e colaboradores, e baseado nas suas ideias e na sua matemática (repetidor com resíduo, medição por bissecção, gravação por Raw Input). Este projeto não é afiliado ao KovaaK's.

Distribuído sob a licença **[GPL-3.0-or-later](LICENSE)**, a mesma do projeto original. Você pode usar, estudar, modificar e redistribuir, desde que mantenha a mesma licença e disponibilize o código-fonte.
