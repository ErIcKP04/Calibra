# Como contribuir

Obrigado pelo interesse! Toda ajuda é bem-vinda, desde corrigir um texto até adicionar um jogo novo.

## Pedir um jogo ou corrigir um valor

Abra uma issue usando o modelo **“Pedido de jogo / valor”**. Ajuda muito informar:

- o nome do jogo e a versão;
- a sens que você usou e o valor medido (yaw, em graus por contagem) ou as contagens por volta;
- como mediu (régua, gravação, ajuste fino) e quantas tentativas fez.

## Reportar um problema

Use o modelo **“Relatar problema”** e descreva o que aconteceu, o que você esperava e a versão do app (aparece em Ajustes → Sobre).

## Mexer no código

1. Faça um fork e crie uma branch: `git checkout -b minha-melhoria`.
2. Instale e rode:
   ```bash
   npm install
   npm start
   ```
3. Mantenha os textos da interface em português simples, pensando em quem não entende de programação.
4. Nunca adicione nada que leia ou altere a memória ou os arquivos de jogos. Qualquer recurso que envie input simulado deve ficar desligado por padrão e com aviso.
5. Descreva a mudança no `CHANGELOG.md` (seção “Não lançado”) e abra um pull request explicando o que mudou e como testou.

### Onde ficam as coisas

- Lista de jogos: `src/lib/presets.js`
- Fórmulas: `src/lib/math.js`
- Telas: `src/pages/`
- Integração com o Windows: `electron/native.cjs`

## Licença

Ao contribuir, você concorda que sua contribuição será distribuída sob a licença GPL-3.0-or-later do projeto.
