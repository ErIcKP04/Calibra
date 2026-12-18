import { useState } from 'react';
import { BookOpen, ChevronDown, ShieldCheck } from 'lucide-react';
import { useApp } from '../AppState.jsx';
import { Kbd } from '../components/ui.jsx';
import { AntiCheatWarning } from './Repeater.jsx';

function Section({ title, children, open: initial = false, tag }) {
  const [open, setOpen] = useState(initial);
  return (
    <section className={`guide-sec ${open ? 'open' : ''}`}>
      <button className="guide-head" onClick={() => setOpen((o) => !o)}>
        <span>
          {title}
          {tag && <span className={`pill ${tag.kind || ''}`}>{tag.text}</span>}
        </span>
        <ChevronDown size={18} />
      </button>
      <div className="guide-body">
        <div>{children}</div>
      </div>
    </section>
  );
}

export default function Guide() {
  const { settings, setPage } = useApp();
  const hk = settings.hotkeys;
  const go = (p) => (
    <a onClick={() => setPage(p)}>
      {{ converter: 'Converter', measure: 'Medir', repeater: 'Giro automático', settings: 'Ajustes' }[p]}
    </a>
  );

  return (
    <div className="page guide">
      <div className="page-head">
        <div>
          <h1>
            <BookOpen size={26} /> Guia rápido
          </h1>
          <p className="muted">Tudo explicado sem complicação. Clique em um tópico para abrir.</p>
        </div>
      </div>

      <Section title="O que esse app faz (em 30 segundos)" open>
        <p>
          Cada jogo usa uma “escala” diferente de sensibilidade. Sens 1 no CS2 não é igual a sens 1 no Valorant. Este app traduz a sua sens de um jogo para outro, para que
          a mira gire <b>exatamente a mesma coisa</b> quando você move o mouse a mesma distância. Assim você não precisa reaprender a mirar em cada jogo.
        </p>
        <p>O jeito mais simples de pensar: o que importa é quantos centímetros você arrasta o mouse para dar uma volta de 360°. O app mantém isso igual em todos os jogos.</p>
      </Section>

      <Section title="Converter a sens de um jogo para outro" tag={{ text: 'mais usado' }}>
        <ol className="steps">
          <li>Abra a página {go('converter')}.</li>
          <li>Em “De onde você vem”, escolha o jogo que você já joga e digite a sens que usa nele.</li>
          <li>Em “Para onde vai”, escolha o jogo novo. O número grande é a sens que você deve colocar nele.</li>
          <li>A tabela “Todos os jogos” mostra o valor para todos os jogos de uma vez. Clique no ícone para copiar.</li>
        </ol>
        <p className="muted">Dica: o botão de setas no meio inverte origem e destino.</p>
      </Section>

      <Section title="O que significam os números">
        <ul className="defs">
          <li>
            <b>cm por 360°</b>: quantos centímetros você arrasta o mouse para dar uma volta completa. Quanto maior, mais “lenta” a sens. A maioria dos jogadores de tiro
            usa entre 25 e 60 cm.
          </li>
          <li>
            <b>CPI / DPI</b>: a “velocidade” do sensor do mouse (configurada no software do mouse). Só muda os valores em cm. A conversão entre jogos funciona mesmo se você
            não souber o seu.
          </li>
          <li>
            <b>Contagens</b>: os “pontinhos” de movimento que o mouse manda para o PC. 800 CPI = 800 contagens por polegada (2,54 cm).
          </li>
          <li>
            <b>Graus por contagem</b> (incremento): quanto a mira gira a cada contagem. É o número que o app usa por trás de tudo.
          </li>
          <li>
            <b>Yaw / valor do jogo</b>: quanto um jogo gira por contagem com sens 1. É a “escala” de cada jogo (CS2 = 0,022; Valorant = 0,07).
          </li>
          <li>
            <b>°/mm e MPI</b>: outras formas de medir a mesma coisa, usadas por jogadores avançados.
          </li>
        </ul>
      </Section>

      <Section title="Meu jogo não está na lista: medir com régua" tag={{ text: '100% seguro', kind: 'ok' }}>
        <p>Funciona em qualquer jogo e não precisa que o app mexa no mouse.</p>
        <ol className="steps">
          <li>Na página {go('measure')}, digite o nome do jogo, a sens que você está usando nele e o CPI do seu mouse.</li>
          <li>Escolha “Com régua”.</li>
          <li>No jogo, mire num ponto bem visível (a quina de uma parede, um poste).</li>
          <li>Encoste o mouse no começo de uma régua/fita métrica e arraste devagar em linha reta até a mira dar uma volta completa e voltar no ponto.</li>
          <li>Digite quantos cm andou e clique em “Adicionar medida”. Faça 3 vezes ou mais.</li>
          <li>Clique em “Salvar e usar no conversor”. Pronto, o jogo entra na sua lista.</li>
        </ol>
        <p className="muted">Por que precisa do CPI aqui? Porque a régua mede cm, e o app precisa transformar cm em contagens. Se não souber, veja “Descobrir o CPI real”.</p>
      </Section>

      <Section title="Medir gravando o movimento do mouse" tag={{ text: '100% seguro', kind: 'ok' }}>
        <p>Mais preciso que a régua e não depende do CPI. O app só “escuta” o seu mouse, igual a qualquer programa (Discord, OBS). Nada é enviado ao jogo.</p>
        <ol className="steps">
          <li>Na página {go('measure')}, escolha “Gravando o mouse”.</li>
          <li>Abra o jogo, mire num ponto fácil de ver.</li>
          <li>
            Aperte <Kbd accel={hk.toggleRec} /> (bipe), gire com a mão uma volta completa até voltar no ponto e aperte <Kbd accel={hk.toggleRec} /> de novo (bipe duplo).
          </li>
          <li>Repita algumas vezes. Se você passou do ponto, marque a tentativa como “Passou”; se não chegou, “Faltou”. Isso ajuda o app a cercar o valor certo.</li>
          <li>Salve o resultado.</li>
        </ol>
        <p className="muted">Dica: gire devagar e com o mouse sempre encostado na mesa. Se o jogo tiver aceleração de mouse, desligue antes.</p>
      </Section>

      <Section title="Descobrir o CPI (DPI) real do mouse">
        <ol className="steps">
          <li>No {go('converter')}, clique em “Medir CPI”.</li>
          <li>Ponha uma régua na mesa, escolha a distância (ex.: 10 cm), clique em Começar.</li>
          <li>Arraste o mouse em linha reta exatamente essa distância e clique em Parar.</li>
          <li>Repita 2 ou 3 vezes e use o valor que se repetir.</li>
        </ol>
      </Section>

      <Section title="Giro automático (igual ao programa original)" tag={{ text: 'avançado', kind: 'warn' }}>
        <p>O app gira a mira sozinho uma volta exata. Serve para conferir se a sens do jogo novo bate: se a mira volta no mesmo ponto, está igual.</p>
        <ol className="steps">
          <li>Ative em {go('repeater')} (leia o aviso abaixo).</li>
          <li>No Conversor, deixe selecionado o jogo de origem e sua sens.</li>
          <li>
            No jogo novo, aperte <Kbd accel={hk.turnOnce} /> para 1 volta ou <Kbd accel={hk.turnMany} /> para várias. Ajuste a sens do jogo até a mira voltar certinho.
          </li>
          <li>
            Parar a qualquer momento: <Kbd accel={hk.stop} />.
          </li>
        </ol>
        <p>
          <b>Por que girar várias voltas?</b> Um erro pequeno quase não aparece em 1 volta, mas em 20 voltas ele vai se somando e fica fácil de ver.
        </p>
        <AntiCheatWarning />
      </Section>

      <Section title="Ajuste fino de precisão" tag={{ text: 'avançado', kind: 'warn' }}>
        <p>Para quem quer o valor exato de um jogo. Usa o giro automático e vai “cercando” o valor certo:</p>
        <ol className="steps">
          <li>Faça uma medida com régua ou gravação primeiro (fica mais rápido).</li>
          <li>Em {go('measure')}, escolha “Ajuste fino automático” e “Começar pelo resultado das tentativas”.</li>
          <li>
            Gire (<Kbd accel={hk.turnMany} />). Se a mira parou depois do ponto, aperte <Kbd accel={hk.lessTurn} />. Se parou antes, <Kbd accel={hk.moreTurn} />.
          </li>
          <li>Cada resposta corta o erro pela metade. Quando a incerteza ficar bem pequena e a mira não sair mais do lugar, salve.</li>
          <li>
            Errou uma resposta? <Kbd accel={hk.clearMem} /> recomeça. As teclas <Kbd accel={hk.jogLeft} /> e <Kbd accel={hk.jogRight} /> movem 1 contagem para conferir de perto.
          </li>
        </ol>
      </Section>

      <Section title="Segurança: dá ban?" open tag={{ text: 'importante', kind: 'ok' }}>
        <div className="safety">
          <ShieldCheck size={22} />
          <div>
            <p>
              <b>O app nunca abre, lê ou modifica o jogo</b> (nada de ler memória, injetar código ou mexer em arquivos do jogo). Ele é um programa separado, como uma
              calculadora.
            </p>
            <ul className="defs">
              <li>
                <b>Converter, medir com régua, gravar o mouse e medir CPI</b>: seguros. O app só faz contas e lê o movimento do seu mouse, como qualquer programa comum.
              </li>
              <li>
                <b>Atalhos de teclado</b>: usam o recurso padrão do Windows, o mesmo de Discord e OBS.
              </li>
              <li>
                <b>Giro automático e ajuste fino</b>: enviam movimento de mouse simulado. Desligados por padrão. Use só em jogos sem anti-cheat, modos offline/treino ou aim
                trainers.
              </li>
            </ul>
          </div>
        </div>
      </Section>

      <Section title="Atalhos de teclado">
        <p>
          Funcionam com o jogo em primeiro plano. Para trocar, vá em {go('settings')}.
        </p>
        <ul className="defs">
          <li>
            <Kbd accel={hk.toggleRec} /> gravar/parar a gravação do giro (seguro)
          </li>
          <li>
            <Kbd accel={hk.turnOnce} /> girar 1 volta · <Kbd accel={hk.turnMany} /> girar várias · <Kbd accel={hk.stop} /> parar
          </li>
          <li>
            <Kbd accel={hk.lessTurn} /> passou · <Kbd accel={hk.moreTurn} /> faltou · <Kbd accel={hk.clearMem} /> recomeçar (ajuste fino)
          </li>
          <li>
            <Kbd accel={hk.jogLeft} /> / <Kbd accel={hk.jogRight} /> mover 1 contagem
          </li>
        </ul>
      </Section>

      <Section title="Perguntas frequentes">
        <ul className="defs">
          <li>
            <b>Deu um número com muitas casas decimais.</b> Coloque no jogo o mais próximo que ele aceitar. Se o jogo só aceita uma barra, chegue o mais perto possível e
            confira com uma medida.
          </li>
          <li>
            <b>E a sens de mira (ADS / zoom)?</b> Este app combina o giro normal (sem mira). A sens de mira depende do campo de visão de cada jogo e é outra conversa.
          </li>
          <li>
            <b>A medida dá diferente cada vez.</b> Normal com régua (mão humana). Faça mais tentativas; o app tira a média. Desligue a aceleração do mouse no Windows
            (“Aumentar precisão do ponteiro”) e no jogo.
          </li>
          <li>
            <b>O valor de um jogo da lista parece errado.</b> Jogos marcados com “confirmar” podem mudar entre versões. Meça você mesmo e salve como jogo medido.
          </li>
          <li>
            <b>Meu atalho não funciona.</b> Outro programa pode estar usando a mesma combinação. Troque em {go('settings')}.
          </li>
        </ul>
      </Section>

      <p className="muted small credits">
        Baseado nas ideias e na matemática do Sensitivity Matcher (KovaaK e colaboradores, GPL-3.0). Este app é distribuído sob a mesma licença.
      </p>
    </div>
  );
}
