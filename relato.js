"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — relato.js
   Catálogo de relato ao vivo com PAUSA nos momentos-chave.
   Cada momento tem uma "construção" (frases neutras que NÃO
   entregam o desfecho) e vários desfechos ramificados (só o
   último é revelado). Ver RELATO_CATALOGO.md para a versão
   humana/editável.

   Placeholders: {jog} jogador do lance · {jog2} outro jogador ·
     {gr} guarda-redes adversário · {def} defesa · {clube} equipa
     em ataque · {adv} equipa adversária · {trein} treinador.
   Carregado ANTES do ui.js (depois do engine.js).
   ============================================================ */

const RELATO = {

  /* ---- MOMENTOS-CHAVE (com pausa): build + desfechos ---- */
  seq: {

    // Remate / ocasião de ataque genérica
    chance: {
      build: [
        "{jog} ganha a bola no meio-campo e acelera...",
        "{clube} troca a bola com paciência à procura de uma brecha...",
        "{jog} levanta a cabeça e vê espaço nas costas da defesa...",
        "Cruzamento tenso para a área, toda a gente salta...",
        "{jog} corta para dentro e arma o pé...",
        "Combinação rápida à entrada da área, a defesa recua...",
        "{jog2} serve {jog} de primeira, que se prepara para rematar...",
        "A jogada cresce pela direita, o estádio começa a levantar-se...",
        "{jog} recebe de costas, gira sobre o defesa e encara a baliza...",
        "Bola em profundidade, {jog} entra na área a todo o gás...",
        "{jog} finta um, finta dois e procura ângulo para o remate...",
        "Passe atrasado para a entrada da área, {jog} chega a rematar de primeira...",
        "{jog} pede a bola aos gritos e o {trein} tapa os olhos no banco...",
        "A bancada já se levanta a meio do lance, pressente golo...",
        "{trein} grita \"à direita!\" e {jog} arma logo para a esquerda..."
      ],
      goal: [
        "...e coloca-a rasteira ao canto, imparável. GOLOOO do {clube}!",
        "...remate seco e a bola morre lá dentro! Que estrondo!",
        "...toca-lhe de raspão e engana o {gr}. Está lá dentro!",
        "...e o {gr} faz um frango de campeonato, a bola escorrega-lhe por baixo do corpo. GOLO!",
        "...a bola vai tão colada ao poste que o {gr} nem se mexeu. GOLO!",
        "...fuzila o {gr} de pé esquerdo! Golaço do {clube}!",
        "...desvia ao segundo poste e a bola beija a rede. Golo!",
        "...nem ele acredita — festeja a olhar para o banco de boca aberta!",
        "...tira um coelho da cartola e enrola o {gr} rasteiro. Golo do {clube}!",
        "...bomba de fora da área que entra a abrir. Que míssil! Golo!"
      ],
      save: [
        "...mas o {gr} cresce na baliza e adivinha tudo!",
        "...defesa monumental do {gr}, com a ponta dos dedos!",
        "...o {gr} fecha o ângulo e a bola bate-lhe no corpo.",
        "...o {gr} voa e tira-a de junto do poste! Que defesa!",
        "...grande mão do {gr} a mandar para canto!",
        "...o {gr} defende sem saber como e fica ele próprio surpreendido!",
        "...{jog} chuta à atmosfera e o {gr} agarra sem qualquer problema."
      ],
      post: [
        "...a bola bate no ferro e sai a escorrer pela linha!",
        "...trave cheia! O estádio leva as mãos à cabeça.",
        "...na trave, com o {gr} já batido!",
        "...o poste tornou-se o melhor defesa do {adv} hoje."
      ],
      out: [
        "...mas atira ao lado, por pouco.",
        "...manda-a para as couves, ninguém sabe onde a bola caiu.",
        "...envia-a para a segunda plateia. Levou as mãos à cara.",
        "...ao lado do poste, a bola morre no fundo da baliza pelo lado de fora.",
        "...e o remate sai tão torto que quase acerta na bandeirola de canto.",
        "...o remate sai tão torto que o extremo do lado quase apanha a bola.",
        "...manda a bola para as couves!!! Que tijolada!",
        "...chuta uma toupeira e a bola sai enrolada e devagarinho pela linha de fundo.",
        "...pega nas orelhas da bola de primeira e atira ao lado.",
        "...remata de pé fraco... e não é só o pé que é fraco. Isto foi um remate?"
      ],
      cleared: [
        "...mas aparece {def} a cortar mesmo em cima da linha!",
        "...tapado à última fração por um corte providencial de {def}.",
        "...{def} atira-se de carrinho e manda para canto!",
        "...finta um, finta dois, finta três, finta-se a si próprio e {def} alivia para a bouça!"
      ],
      disallowed: [
        "...a bola entra... mas {ast} assinala fora de jogo! Anulado.",
        "...festejam nas bancadas... mas havia falta no início do lance. Nada feito.",
        "...a bola entra, mas a bandeira de {ast} já estava no ar. Fora de jogo!",
        "...golo anulado por falta no início da jogada. Nada feito.",
        "...festa travada: fora de jogo milimétrico assinalado por {ast}."
      ],
      mistake: [
        "...a bola entra... e {ast} levanta a bandeira! A repetição mostra que estava DENTRO. Golo mal anulado!",
        "...anulado por um fora de jogo que só {ast} viu. O {clube} não quer acreditar!",
        "...fora de jogo no fígado! Nem com uma régua se percebe o que {ast} viu.",
        "...{ast} dormiu na bandeirada — golo limpo atirado para o caixote. Escândalo!"
      ]
    },

    // Grande penalidade
    penalty: {
      build: [
        "Penálti! O {clube} tem aqui uma oportunidade de ouro...",
        "{jog} coloca a bola na marca e respira fundo...",
        "Silêncio no estádio: {jog} contra {gr}, frente a frente...",
        "O {gr} salta em cima da linha a tentar intimidar...",
        "{jog} olha para a marca, olha para o {gr}, olha para o céu...",
        "Toda a gente atrás da baliza a fazer barulho para desconcentrar...",
        "O árbitro aponta para a marca de grande penalidade — protestos do {adv}...",
        "{jog} limpa a marca com o pé, coloca a bola, afasta-se uns passos...",
        "O {gr} tenta ganhar tempo e conversa com o árbitro...",
        "Tensão máxima: a época do {clube} pode passar por aqui...",
        "Lá de fora, um adepto oferece uma cerveja a {jog} para ele falhar...",
        "Pede-se VAR nas bancadas... ou será ao BAR? Ninguém percebe...",
        "A bancada pede penálti aos berros e {arb}... aponta para a marca! O {adv} protesta tudo.",
        "Lance dividido na área, o avançado deixa-se cair, e {arb} apita penálti muito contestado..."
      ],
      goal: [
        "...bate com frieza ao canto, o {gr} foi para o outro lado. Golo!",
        "...meio-chapa ao meio, o {gr} atirou-se cedo. Está lá dentro!",
        "...encosta a bola ao poste, o {gr} nem se mexeu. Golo!",
        "...pé cheio ao ângulo, indefensável. Está lá dentro!",
        "...picadinha ao meio com uma lata do tamanho do estádio. Golo!",
        "...faz a paradinha, o {gr} já se tinha atirado, e encosta com calma. Golo!"
      ],
      save: [
        "...mas o {gr} voa e defende! Que penálti agarrado!",
        "...o {gr} adivinha o canto e trava tudo com os pés! Herói do dia!",
        "...o {gr} mergulha e segura a bola contra o peito! Defendeu!"
      ],
      miss: [
        "...e atira por cima da barra! Desperdiçou por completo.",
        "...bate no poste e sai! Não acredita no que fez.",
        "...manda a bola para as couves! Falhou um penálti incrível.",
        "...escorrega no momento do remate e a bola vai mansa para as mãos do {gr}.",
        "...atira a um metro do poste, o {gr} nem se mexeu. Que falhanço!"
      ]
    },

    // Livre perigoso
    freekick: {
      build: [
        "Falta perigosa à entrada da área, boa posição para o livre...",
        "{jog} coloca a bola, mede a barreira, dá uns passos atrás...",
        "A barreira salta, o {gr} organiza os companheiros...",
        "{jog} pede à barreira que salte menos; a barreira ignora-o...",
        "Livre em zona frontal, a uns 20 metros. Perigo para o {adv}...",
        "{jog} e {jog2} discutem quem vai bater o livre...",
        "O árbitro conta os passos da barreira, o estádio em silêncio...",
        "A barreira do {adv} nervosa, salta antes de tempo...",
        "O {gr} pede mais um na barreira; o apanha-bolas entra em campo e o árbitro manda-o sair..."
      ],
      goal: [
        "...e faz uma curva perfeita por cima da barreira! Golaço!",
        "...rasteiro por baixo da barreira, o {gr} ficou pregado. Golo!",
        "...contorna a barreira e enfia-a no ângulo! Que livre!"
      ],
      wall: [
        "...mas a bola bate na barreira e afasta-se.",
        "...a barreira aguenta e alivia o perigo.",
        "...a barreira do {adv} come a bola com o peito e alivia."
      ],
      save: [
        "...boa tentativa, mas defesa segura do {gr}.",
        "...o {gr} desvia para canto com um manápula enorme."
      ],
      out: [
        "...e manda-a a rasar o poste, por centímetros!",
        "...manda-a para as couves, por cima de tudo e de todos.",
        "...a bola foi tão por cima que quase acertou no relógio do estádio. A sorte é estar atrasado!",
        "...bate com estrondo na barra e sobra para o {gr}! Ainda se ouve o ferro a tremer."
      ]
    },

    // Cabeceamento / bola parada
    header: {
      build: [
        "Canto para o {clube}, sobem os centrais para a área...",
        "Cruzamento fechado, confusão na pequena área...",
        "{jog} desmarca-se ao primeiro poste, o {gr} hesita...",
        "O {gr} grita \"minha!\" e depois arrepende-se a meio do salto...",
        "Livre lateral para a área, sobem os gigantes do {clube}...",
        "Cruzamento tenso ao segundo poste, {jog} ataca a bola...",
        "Pontapé de canto ensaiado do {clube}, a defesa desorganiza-se...",
        "A bola sobra na área após o canto, confusão total...",
        "O {gr} grita \"é minha!\" e da bancada responde-se \"batido!\"..."
      ],
      goal: [
        "...{jog} cabeceia para o fundo das redes! Golo de bola parada!",
        "...o {gr} sai da baliza e fica a apanhar bonés — {jog} cabeceia para o golo!",
        "...cabeceamento picado, a bola bate no chão e sobe para dentro! Golo!",
        "...desvio ao primeiro poste e a bola entra! Golo!",
        "...meio de cabeça, meio de ombro — o que conta é que está lá dentro! Golo!"
      ],
      save: [
        "...mas o {gr} sai bem e agarra no ar.",
        "...o {gr} soca para longe e desfaz o perigo.",
        "...o {gr} sai dos postes e faz a recolha segura.",
        "...grande confusão na área, jogadores no chão, e o {gr} agarra com toda a tranquilidade. Segue jogo!"
      ],
      out: [
        "...cabeceamento ao lado, escapou a boa ocasião.",
        "...cabeceia por cima com o golo à sua mercê. Que falhanço!",
        "...cabeça em cima da bola e a bola vai por cima. Que desperdício."
      ]
    },

    // Isolado / cara a cara
    solo: {
      build: [
        "Passe a rasgar a defesa — {jog} fica isolado!",
        "{jog} ganha as costas ao último defesa e parte sozinho para a baliza...",
        "Só o {gr} pela frente, o estádio prende a respiração...",
        "{jog} tem tanto tempo que quase pede indicações ao banco...",
        "Falha a linha defensiva do {adv} e {jog} fica em posição de golo!",
        "Bola nas costas dos centrais, {jog} corre atrás dela com o {gr} a sair...",
        "{jog} dribla o último homem e fica de baliza aberta...",
        "Duelo individual: {jog} contra o {gr}, mano a mano...",
        "{jog} olha para o fiscal de linha — a bandeirola fica em baixo, segue!",
        "{jog} parece uma flecha lançada em direção à baliza...",
        "Rapidíssimo, o {jog} — parece o Speedy Gonzales a caminho do golo..."
      ],
      goal: [
        "...atira à figura do {gr} e ainda encosta no ressalto! Golo!",
        "...espera, espera e coloca ao canto. Que sangue-frio! Golo!",
        "...finta o {gr} e encosta para a baliza deserta. Golo!",
        "...simula o remate, o {gr} deita-se, contorna-o e encosta. Golo!",
        "...o {gr} tenta a mancha e {jog} pica-lhe a bola por cima. Que chapéu! Golaço!"
      ],
      save: [
        "...mas o {gr} sai dos postes e fecha-lhe o ângulo. Defesa enorme!",
        "...o {gr} faz-se enorme e fecha-lhe a baliza toda!",
        "...pensou tanto que o {gr} teve tempo de lhe roubar a bola dos pés.",
        "...troca os pés, chuta o chão e a bola sobra mansa para o {gr}."
      ],
      out: [
        "...e, sozinho, atira ao lado! Impossível de explicar.",
        "...com a baliza à sua frente, atira para as couves! Inacreditável.",
        "...tenta o chapéu e manda a bola muito por cima. Que falhanço!",
        "...troca os pés, chuta o chão e manda a bola para bem longe da baliza!"
      ]
    },

    // Contra-ataque relâmpago
    counter: {
      build: [
        "Rouba o {clube} e sai a correr — contra-ataque letal!",
        "Três contra dois, o {clube} voa para a baliza adversária...",
        "{jog} conduz a bola meio-campo fora, a defesa a recuar em pânico...",
        "Perde o {adv} a bola no ataque e o {clube} lança o contra-ataque!",
        "Espaços enormes, o {clube} corre para a baliza com tudo a favor...",
        "{jog} conduz em velocidade, dois companheiros a acompanhar...",
        "Transição rápida, a defesa do {adv} completamente aberta...",
        "Dois passes e o {clube} está à entrada da área contrária..."
      ],
      goal: [
        "...{jog} serve {jog2} que só tem de encostar. Golo em velocidade!",
        "...tabela perfeita e {jog} finaliza! Contra-ataque de manual!",
        "...define com classe e coloca ao canto. Contra-ataque letal!"
      ],
      save: [
        "...mas o {gr} sai a tempo e trava o contra-ataque!",
        "...a defesa do {adv} recupera à última e corta o lance.",
        "...o {gr} sai como um foguetão e desarma na hora certa!"
      ],
      out: [
        "...e, com tudo a favor, {jog} atira para fora! Que desperdício.",
        "...precipita-se no último passe e deita tudo a perder.",
        "...precipita-se e manda a bola para as couves. Contra-ataque estragado."
      ]
    },

    // Cartão vermelho / falta violenta
    red: {
      build: [
        "Entrada dura de {jog}, o árbitro corre para o lance...",
        "{jog2} foi ceifado a meio do campo, ficou toda a gente a olhar...",
        "{jog} arranca o adversário pela raíz — muita confusão no relvado...",
        "{jog} já pede desculpa antes de o árbitro decidir o que fazer...",
        "Carrinho por trás de {jog} — o estádio levanta-se a protestar...",
        "Cotovelada na disputa de bola, o árbitro viu tudo...",
        "{jog} trava o contra-ataque com falta tática, era a última linha...",
        "O árbitro chama {jog} e leva a mão ao bolso muito devagar...",
        "Entrada dividida e {arb} corre 40 metros só para mostrar o cartão...",
        "Falta que ninguém viu — mas {arb} já levou a mão ao bolso. O {trein} do {adv} nem protesta de tão surpreendido."
      ],
      direct: [
        "...cartão vermelho! {jog} deixa o {clube} com dez!",
        "...expulso! Entrada demasiado dura, não há discussão.",
        "...vermelho direto! Não havia outra decisão. {clube} reduzido a dez.",
        "...vermelho! O {trein} ri, mas com cara de quem só lhe apetece chorar.",
        "...Bremeilho! Bermelho! Encarnado! Rojo... que poliglota... Rua!"
      ],
      second: [
        "...segundo amarelo e rua! {jog} vai para o balneário mais cedo.",
        "...amarelo que é o segundo — está expulso! O {clube} fica com menos um.",
        "...amarelo mais amarelo dá vermelho! É a vida — segue jogo, com menos um do {clube}."
      ],
      yellowonly: [
        "...fica-se pelo amarelo. {jog} respira de alívio.",
        "...só admoestação verbal, o árbitro perdoa desta vez.",
        "...mostra só o amarelo. Ficou muito perto do vermelho.",
        "...é amarelo — aqui, na Lua e em Marte!"
      ]
    },

    // Lesão
    injury: {
      build: [
        "{jog} fica caído no relvado, a equipa médica entra...",
        "{jog} pede substituição e o {trein} finge que não vê...",
        "{jog} sente qualquer coisa e pede assistência a coxear...",
        "Choque de cabeças na área, {jog} fica no chão...",
        "O jogo pára, {jog} pede a maca a fazer sinal para o banco..."
      ],
      light: [
        "...recupera e continua, foi apenas um susto.",
        "...levanta-se, sacode a poeira e volta ao jogo.",
        "...faz uns alongamentos e segue em frente. Falso alarme.",
        "...talvez tenha ficado até com os dois pés mais direitos.",
        "...nada que o spray milagroso não resolva."
      ],
      grave: [
        "...sai de maca, não tem condições para continuar. Má notícia para o {clube}.",
        "...abana a cabeça para o banco: não dá para continuar.",
        "...pela cara de dor, isto vai deixá-lo de fora uns bons tempos."
      ]
    },

    // Autogolo (quase sempre caricato)
    own: {
      build: [
        "{def} tenta o alívio tranquilo para trás...",
        "Cruzamento perigoso, {def} tenta cortar de qualquer maneira...",
        "Cruzamento venenoso rasteiro, {def} tenta cortar em cima da linha...",
        "Recuo de cabeça de {def} para o guarda-redes, sem olhar..."
      ],
      goal: [
        "...e faz o autogolo mais bonito da jornada! O banco não quer acreditar.",
        "...corta para a própria baliza, o {gr} nem teve tempo de protestar.",
        "...o alívio sai torto e engana o próprio guarda-redes. Autogolo!",
        "...acerta nas orelhas da bola e enfia-a no seu próprio ângulo. Autogolo de coleção!"
      ]
    },

    // Drama do último minuto (90+x)
    latedrama: {
      build: [
        "Última jogada do jogo, tudo ou nada para o {clube}...",
        "O quarto árbitro levanta a placa e há mais uma bola na área...",
        "O {trein} já não olha para o campo, olha só para o relógio...",
        "Últimos segundos, sobe até o guarda-redes do {clube} para a área...",
        "É agora ou nunca, canto para o {clube} no descontar do tempo...",
        "O relógio a correr, o {adv} só quer que o árbitro apite..."
      ],
      goal: [
        "...{jog} aparece do nada e marca no último suspiro! Loucura total!",
        "...golo em cima do apito! O {clube} arranca o resultado do fundo do baú!",
        "...e o {clube} marca já para lá do minuto 90! Delírio absoluto!"
      ],
      miss: [
        "...{jog} atira por cima na última bola do jogo. Ficou pela vontade.",
        "...o {gr} agarra em cima da hora e segura o resultado. Fim!",
        "...a última bola do jogo sai ao lado. Fim: ficou o que ficou.",
        "...a bola sobra para {jog}, baliza escancarada e... atira ao lado! Nem ele acredita!"
      ]
    }
  },

  /* ---- INDISCIPLINA (cartões de decisão): situação + justificação + multa cómica ---- */
  disciplina: {
    situacoes: [
      "chegou atrasado ao treino",
      "faltou ao treino sem avisar",
      "foi apanhado num bar na véspera do jogo",
      "discutiu com um colega no balneário",
      "publicou uma bocarra nas redes sociais",
      "apareceu no treino sem uma das chuteiras",
      "adormeceu na sala de vídeo a meio da preleção",
      "chegou ao estádio com o equipamento trocado"
    ],
    justSeria: [
      "explicou que teve uma emergência familiar",
      "disse que o carro se avariou na estrada",
      "estava com febre e não quis atrapalhar o grupo",
      "teve de levar um filho às urgências",
      "garantiu que houve um mal-entendido com os horários"
    ],
    justComica: [
      "jurou que o despertador atualizou sozinho para o fuso do Japão",
      "disse que o cão comeu as chuteiras e foi procurá-las",
      "garantiu que estava a fazer 'recuperação ativa' no bar",
      "afirmou que se perdeu a caminho de um treino que faz há dez anos",
      "explicou que o GPS o mandou para outra cidade com o mesmo nome",
      "disse que estava a 'estudar o adversário' na televisão do bar"
    ],
    multas: [
      "uma grade de cerveja para o balneário",
      "limpar o balneário depois do jogo",
      "pagar o lanche a toda a equipa uma semana",
      "lavar as botas do plantel inteiro",
      "cantar o hino do clube em cima da marquesa"
    ]
  },

  /* ---- CONFERÊNCIAS DE IMPRENSA ----
     fx: morale (equipa) · board (confiança direção) · fans (apoio dos adeptos) · rep (reputação) ·
         rival (humor do rival, +provoca) · pmorale (jogador mencionado)
     target (em perguntas sobre {jogador}): "star" (jogador em destaque) · "bench" (pouco utilizado) · ausente=aleatório
     Categorias: pre · post (com cond: win/bigwin/loss/bigloss/draw/any) · tatica · banco · misc */
  imprensa: {
    pre: [
      { q:"Vão ao jogo com o {adv} como favoritos?",
        opts:[ {label:"Somos favoritos e vamos ganhar", fx:{morale:2, board:1, rival:1, fans:3}},
               {label:"Respeitamos o {adv}, vai ser difícil", fx:{board:1, fans:-1}},
               {label:"Não faço previsões", fx:{}} ] },
      { q:"Que dizes sobre o momento de {jogador}?", target:"star",
        opts:[ {label:"Confio totalmente nele", fx:{pmorale:4, fans:2}},
               {label:"Tem de dar mais", fx:{pmorale:-4, board:1, fans:-1}},
               {label:"Não falo de jogadores em particular", fx:{}} ] },
      { q:"Provocam-te sobre o {rival}. Respondes?",
        opts:[ {label:"Vamos passar-lhes por cima", fx:{morale:3, rival:3, board:-1, fans:5}},
               {label:"Foco no nosso trabalho", fx:{}},
               {label:"Respeito o {rival}", fx:{rival:-2, board:1, fans:-3}} ] },
      { q:"A direção espera resultados. Sentes pressão?",
        opts:[ {label:"A pressão faz parte, assumo-a", fx:{board:2, rep:1}},
               {label:"Confio no meu trabalho", fx:{morale:1}},
               {label:"Só penso no próximo jogo", fx:{}} ] },
      { q:"Os adeptos esperam espetáculo. Prometes golos?",
        opts:[ {label:"Vamos dar-lhes uma festa!", fx:{fans:5, morale:2, board:-1}},
               {label:"Prometo entrega, o resto vem", fx:{fans:1}},
               {label:"O importante é ganhar, seja como for", fx:{fans:-2, board:1}} ] },
      { q:"Como está o balneário para este jogo?",
        opts:[ {label:"Nunca vi o grupo tão ligado", fx:{morale:3, fans:1}},
               {label:"Concentrados e humildes", fx:{morale:1}},
               {label:"Há muito a melhorar, e eles sabem", fx:{morale:-2, board:1}} ] },
      { q:"O {adv}, orientado por {tradv}, muda muito de jogo para jogo. Difícil de preparar?",
        opts:[ {label:"Estudámos tudo, estamos prontos", fx:{board:1}},
               {label:"Preocupa-me mais a minha equipa", fx:{}},
               {label:"Seja qual for o plano deles, ganhamos", fx:{fans:2, rival:1, board:-1}} ] },
      { q:"Falou-se de interesse de outro clube em ti. Confirmas?",
        opts:[ {label:"Estou muito feliz aqui", fx:{board:3, fans:2}},
               {label:"Nunca digo nunca", fx:{board:-3, fans:-2}, rumor:"o treinador do {clube} não fechou a porta a uma saída."},
               {label:"Não comento rumores", fx:{}} ] },
      { q:"Uma palavra para os adeptos que vão encher a bancada?",
        opts:[ {label:"São o nosso 12º jogador!", fx:{fans:6, morale:1}},
               {label:"Contamos com eles até ao fim", fx:{fans:3}},
               {label:"Que venham, mas o foco é o jogo", fx:{fans:-1}} ] }
    ],
    post: [
      { cond:"win", q:"Qual foi o segredo da vitória?",
        opts:[ {label:"Todo o mérito é dos jogadores", fx:{morale:3, fans:3}},
               {label:"O meu trabalho está a dar frutos", fx:{rep:2, morale:-1, fans:-1}},
               {label:"Também tivemos alguma sorte", fx:{board:-1, fans:1}} ] },
      { cond:"win", q:"Os adeptos saíram em euforia. Recado para eles?",
        opts:[ {label:"Esta vitória é deles!", fx:{fans:6}},
               {label:"Ainda não ganhámos nada", fx:{board:1, fans:-1}},
               {label:"Vamos por mais!", fx:{fans:2, morale:1}} ] },
      { cond:"bigwin", q:"Goleada! A equipa foi implacável hoje.",
        opts:[ {label:"Somos candidatos, digo-o já", fx:{fans:6, board:-2, rival:2}},
               {label:"Foi um bom dia, só isso", fx:{board:1}},
               {label:"Respeito ao adversário, foi cruel", fx:{fans:-1, rep:1}} ] },
      { cond:"loss", q:"Como explicas este resultado negativo?",
        opts:[ {label:"Assumo a responsabilidade", fx:{board:2, morale:2, fans:2}},
               {label:"Fomos prejudicados na arbitragem", refctx:true, fx:{rep:1, board:-1, rival:1, fans:1}},
               {label:"A equipa não esteve à altura", fx:{morale:-4, board:1, fans:-3}} ] },
      { cond:"loss", q:"Ouviram-se assobios no final. Preocupa-te?",
        opts:[ {label:"Têm todo o direito, vamos corrigir", fx:{fans:3, board:1}},
               {label:"Compreendo a frustração deles", fx:{fans:1}},
               {label:"Não ligo a assobios", fx:{fans:-5, board:-1}} ] },
      { cond:"bigloss", q:"Uma derrota pesada. O que falhou?",
        opts:[ {label:"A culpa é minha, dou a cara", fx:{board:3, fans:2, morale:1}},
               {label:"Foi um dia para esquecer depressa", fx:{fans:-2}},
               {label:"Vamos treinar o dobro esta semana", fx:{morale:-2, board:1}} ] },
      { cond:"draw", q:"Empate. Dois pontos perdidos ou um ganho?",
        opts:[ {label:"Dois perdidos, queríamos mais", fx:{fans:2, board:-1}},
               {label:"Um ponto que se soma", fx:{board:1}},
               {label:"Depende do que aí vem", fx:{}} ] },
      { cond:"any", q:"Uma palavra sobre a exibição de {jogador}?", target:"star",
        opts:[ {label:"Esteve enorme, é um orgulho", fx:{pmorale:5, fans:2}},
               {label:"Pode e tem de fazer melhor", fx:{pmorale:-4, board:1, fans:-1}},
               {label:"Avalio a equipa como um todo", fx:{morale:1}} ] },
      { cond:"any", q:"O que muda daqui para a frente?",
        opts:[ {label:"Vamos lutar por tudo", fx:{fans:2, morale:1}},
               {label:"Um jogo de cada vez", fx:{}},
               {label:"Há muito a melhorar", fx:{morale:-1, board:1}} ] }
    ],
    // perguntas táticas
    tatica: [
      { q:"Voltaste a apostar no bloco baixo. É a tua identidade?",
        opts:[ {label:"É o que nos dá resultados", fx:{board:1}},
               {label:"Adaptamo-nos a cada jogo", fx:{rep:1}},
               {label:"Prefiro atacar, mas há que ter juízo", fx:{fans:-1}} ] },
      { q:"A equipa sofre muitos golos. É problema defensivo?",
        opts:[ {label:"Estamos a trabalhar nisso", fx:{}},
               {label:"Marcamos mais do que sofremos", fx:{fans:1, board:-1}},
               {label:"A responsabilidade é coletiva", fx:{morale:1}} ] },
      { q:"Muita gente pede um médio mais criativo no onze. Ouves?",
        opts:[ {label:"Quem decide o onze sou eu", fx:{board:1, fans:-2}},
               {label:"Tenho isso em conta", fx:{fans:1}},
               {label:"Talvez seja altura de mudar", fx:{fans:2, morale:-1}} ] },
      { q:"Jogas sempre no mesmo sistema. Não é previsível?",
        opts:[ {label:"Se funciona, não se mexe", fx:{board:1}},
               {label:"Temos variantes preparadas", fx:{rep:1}},
               {label:"Vou surpreender em breve", fx:{fans:1}} ] },
      { q:"As bolas paradas têm sido decisivas. Trabalho de bastidores?",
        opts:[ {label:"Treinamos isso todas as semanas", fx:{rep:1, fans:1}},
               {label:"Temos bons batedores", fx:{}},
               {label:"Sorte também conta", fx:{board:-1}} ] },
      { q:"Preferes controlar o jogo ou explorar o erro do adversário?",
        opts:[ {label:"Queremos a bola sempre", fx:{fans:2, board:-1}},
               {label:"Equilíbrio acima de tudo", fx:{board:1}},
               {label:"O que o jogo pedir", fx:{rep:1}} ] }
    ],
    // perguntas de tática e estatística (feitas pelo órgão com foco:"stats" — Remate Digital)
    stats: [
      { q:"Os nossos números: {gm} golos marcados e {gs} sofridos em {jogos} jogos. Onde está a margem de progressão?", min:3,
        opts:[ {label:"No processo defensivo", fx:{board:1}},
               {label:"No último terço, temos de matar os jogos", fx:{fans:1}},
               {label:"Os números não contam a história toda", fx:{rep:-1, morale:1}} ] },
      { q:"{jogador} é o melhor marcador da equipa, com {golosj}. Onde é que ele rende mais?", target:"scorer", min:3,
        opts:[ {label:"Dentro da área, a finalizar", fx:{pmorale:3}},
               {label:"A atacar o espaço nas costas da defesa", fx:{pmorale:2, rep:1}},
               {label:"Ainda tem muito para dar", fx:{pmorale:1, board:1}} ] },
      { q:"{jogador} tem a melhor média de notas do plantel. É o jogador mais importante da equipa?", target:"rating", min:3,
        opts:[ {label:"É fundamental para o que fazemos", fx:{pmorale:4, morale:-1}},
               {label:"O mais importante é o coletivo", fx:{morale:1}},
               {label:"Merece estar no 11 da Jornada", fx:{pmorale:3, fans:1}} ] },
      { q:"{jogador} já leva {amarelos}. A agressividade está a custar caro?", target:"cards", min:4,
        opts:[ {label:"Já falámos, tem de controlar", fx:{pmorale:-2, board:1}},
               {label:"Prefiro um jogador intenso", fx:{pmorale:2, fans:1}},
               {label:"Alguns cartões foram injustos", fx:{pmorale:2, board:-1}} ] },
      { q:"Jogas em {form} com mentalidade {ment}. Porquê este sistema e não outro?",
        opts:[ {label:"É o que melhor serve os jogadores que tenho", fx:{morale:1}},
               {label:"Dá-nos equilíbrio sem bola", fx:{board:1}},
               {label:"Muda conforme o adversário", fx:{rep:1}} ] },
      { q:"Tens a equipa em {pressao} e ritmo {ritmo}. Na distrital, compensa pressionar alto?",
        opts:[ {label:"Recuperar perto da baliza é meio golo", fx:{fans:1}},
               {label:"Depende do estado do relvado", fx:{rep:1}},
               {label:"Gerir a energia é decisivo", fx:{board:1}} ] },
      { q:"Estão em {pos} lugar. Os números dizem que a equipa pode render mais?", min:3,
        opts:[ {label:"Sim, e vamos lá chegar", fx:{fans:2, board:-1}},
               {label:"Estamos onde merecemos", fx:{board:1}},
               {label:"Contem connosco no fim", fx:{morale:1, rep:1}} ] },
      { q:"Que número é que analisas primeiro depois de um jogo?",
        opts:[ {label:"Os golos sofridos", fx:{board:1}},
               {label:"As ocasiões criadas", fx:{fans:1}},
               {label:"Os pontos. O resto é conversa", fx:{rep:1}} ] },
      { q:"Os nossos dados mostram muitos golos de bola parada nesta divisão. Treinam isso à parte?",
        opts:[ {label:"Todas as semanas, com batedores definidos", fx:{rep:1}},
               {label:"Mais a defender do que a atacar", fx:{board:1}},
               {label:"Isso fica no balneário", fx:{fans:1}} ] },
      { q:"Para o 11 da Jornada do Remate Digital: quem do teu plantel merece mais destaque?", target:"star",
        opts:[ {label:"{jogador}, sem dúvida", fx:{pmorale:4, morale:-1}},
               {label:"Todos. Não destaco ninguém", fx:{morale:1}},
               {label:"Esperem pelo próximo jogo", fx:{fans:1}} ] }
    ],
    // perguntas sobre um jogador pouco utilizado
    banco: [
      { q:"{jogador} quase não joga. Está fora dos teus planos?", target:"bench",
        opts:[ {label:"Conto com ele, a vez dele vem", fx:{pmorale:5, fans:1}},
               {label:"Tem de trabalhar mais para jogar", fx:{pmorale:-3, board:1}},
               {label:"Pode sair se aparecer proposta", fx:{pmorale:-6, fans:-1}, rumor:"{jogador} estaria de saída do {clube}."} ] },
      { q:"Os adeptos pedem para veres mais {jogador}. Dás-lhe minutos?", target:"bench",
        opts:[ {label:"Vai ter a sua oportunidade", fx:{pmorale:4, fans:3}},
               {label:"Joga quem merecer", fx:{board:1, fans:-1}},
               {label:"Não decido pela bancada", fx:{fans:-3, board:1}} ] },
      { q:"{jogador} mostrou-se descontente com a falta de jogo. Comentas?", target:"bench",
        opts:[ {label:"Falámos, está tudo resolvido", fx:{pmorale:3, morale:1}},
               {label:"Tem razões para estar chateado", fx:{pmorale:2, board:-1}},
               {label:"Quem quer jogar, treina para isso", fx:{pmorale:-4, board:1, morale:-1}} ] },
      { q:"Há quem diga que {jogador} é peso morto no plantel. Concordas?", target:"bench",
        opts:[ {label:"De todo, é importante para o grupo", fx:{pmorale:5, fans:1}},
               {label:"Está a ser avaliado", fx:{pmorale:-2}},
               {label:"O plantel é longo, é normal", fx:{}} ] },
      { q:"Vais dar titularidade a {jogador} para o valorizar no mercado?", target:"bench",
        opts:[ {label:"Não jogo com contas de mercado", fx:{rep:1, board:1}},
               {label:"Se render, joga e valoriza-se", fx:{pmorale:2}},
               {label:"Cada coisa a seu tempo", fx:{}} ] }
    ],
    // perguntas inusitadas / cómicas / lançar boatos (podem sair em qualquer conferência)
    misc: [
      { q:"Perguntam se vais atrás de um craque do {rival} em janeiro.",
        opts:[ {label:"Deixo a porta aberta...", fx:{rival:2}, rumor:"o {clube} andaria de olho num jogador do {rival}."},
               {label:"Estou focado no meu plantel", fx:{board:1}} ] },
      { q:"Um adepto desafia-te: prometes bigode até ao fim da época se subires?",
        opts:[ {label:"Prometo o bigode!", fx:{morale:2, rep:1, fans:2}},
               {label:"Vamos com calma...", fx:{}} ] },
      { q:"Corre o boato de que só bebes o café do bar em frente ao estádio.",
        opts:[ {label:"É a minha superstição sagrada", fx:{rep:1}},
               {label:"Não comento a minha vida privada", fx:{}} ] },
      { q:"Dizem que a tua playlist no balneário é de fazer fugir os jogadores.",
        opts:[ {label:"A minha música é que motiva!", fx:{morale:2}},
               {label:"Vou passar o comando aos jogadores", fx:{morale:1}} ] },
      { q:"É verdade que dormes com a camisola do clube?",
        opts:[ {label:"Todas as noites", fx:{morale:1}},
               {label:"Isso fica entre mim e a camisola", fx:{rep:1}} ] },
      { q:"Um miúdo pergunta-te se o {clube} vai ser campeão.",
        opts:[ {label:"Prometo-te que vamos tentar tudo!", fx:{fans:4, board:-1}},
               {label:"Vamos com os pés na terra", fx:{board:1}} ] },
      { q:"Desafiam-te a treinar de fato e gravata se ganhares a taça.",
        opts:[ {label:"Combinado, tenho palavra!", fx:{fans:3, rep:1}},
               {label:"Logo se vê", fx:{}} ] },
      { q:"Perguntam qual o teu prato preferido no pós-jogo.",
        opts:[ {label:"Bacalhau à moda cá da terra!", fx:{fans:2}},
               {label:"Só penso em futebol", fx:{}} ] },
      { q:"Um jornalista pergunta se o {clube} vai contratar um extraterrestre avançado.",
        opts:[ {label:"Se marcar golos, assino já", fx:{rep:1}},
               {label:"Prefiro talento cá do burgo", fx:{morale:1}, rumor:"o {clube} aposta forte na formação local."} ] }
    ]
  },

  /* ---- Reação caricata do CAPITÃO ao ser substituído (sem efeito na moral) ---- */
  captainSub: [
    "O capitão sai a resmungar e atira o colete para o banco.",
    "O capitão nem olha para o treinador ao sair — senta-se de braços cruzados.",
    "O capitão sai visivelmente aziado e dá um pontapé numa garrafa de água.",
    "O capitão abana a cabeça a caminho do banco. Não gostou nada de sair.",
    "O capitão tira a braçadeira devagar e entrega-a sem uma palavra.",
    "O capitão aponta para o próprio peito a protestar antes de se sentar."
  ],

  /* ---- AMBIENTE (frases de contexto, sem pausa) ---- */
  ambient: {
    press: ["{clube} carrega para a frente", "grande pressão do {clube}", "{clube} instala-se no meio-campo adversário", "{clube} manda no jogo"],
    balance: ["jogo equilibrado", "muita luta pela bola", "as equipas estudam-se", "ritmo mais partido agora"],
    defensive: ["O {adv} estacionou o autocarro em frente à baliza — muralha total.", "O {adv} meteu toda a gente atrás da linha da bola.", "Nem com uma escada o {clube} passa este autocarro."]
  },

  /* ---- SITUAÇÕES INSÓLITAS (folclore — não mexem no resultado) ---- */
  folclore: [
    ["O jogo pára: um cão entra a correr no relvado e ninguém o apanha.", "Lá vai o cão a driblar meio plantel antes de sair."],
    ["Uma gaivota pousa no meio-campo, muito confiante, e o árbitro espera."],
    ["Uma galinha atravessa a área — o {gr} não sabe se defende ela ou a bola."],
    ["Um gato passeia junto à linha lateral como se pagasse bilhete."],
    ["Um pato instala-se numa poça e recusa-se a sair do relvado."],
    ["Uma cabra fugida do monte decide inspecionar a baliza. Jogo interrompido."],
    ["Um pombo pousa no travessão e assiste ao jogo do melhor lugar do estádio."],
    ["{jog} dá um chuto na atmosfera e falha a bola por completo. Fica a olhar para o pé."],
    ["A bola fura no meio do lance e desincha ali mesmo. Vai buscar-se outra."],
    ["{jog} escorrega e senta-se na relva; levanta-se a fingir que não foi nada."],
    ["{jog} perde uma chuteira e continua a jogar de meia num pé só."],
    ["{jog} faz um passe magnífico... para o árbitro."],
    ["O árbitro avisa {jog} de que tem a camisola do avesso. Toca a corrigir."],
    ["O árbitro deixa cair todos os cartões ao tirar um do bolso."],
    ["O apito não funciona e o árbitro sopra três vezes até sair som."],
    ["Os aspersores ligam-se sozinhos a meio do jogo. Banho geral."],
    ["A bandeirola de canto cai e ninguém sabe de quem é a culpa."],
    ["O altifalante toca o hino de golo... da equipa errada."],
    ["Nevoeiro cerrado desce sobre o estádio; mal se vê a outra baliza."],
    ["Uma rajada de vento leva o boné do {trein} para o meio do campo."],
    ["Um adepto atira um cachecol para o relvado e {jog} devolve-o com um sorriso."],
    ["A bola vai para a bancada e o adepto recusa-se a devolvê-la. Negociação em curso."],
    ["Rebenta um petardo de alegria nas bancadas — susto geral, jogo parado."],
    ["{jog} amarra os atacadores com tanta calma que o árbitro já espera por ele."],
        ["{jog} celebra um golo... que estava fora de jogo há três minutos."],
        ["O árbitro leva com a bola em cheio e finge que foi tudo planeado."],
    ["Pede-se o VAR... mas isto é o distrital. {arb} vai ao BAR beber um fino e volta já.", "Segue o jogo!"],
    ["{ast} dá a bandeirada mais lenta do distrito — já ninguém sabe o que assinalou."],
    ["{arb} perde o apito algures no bolso e o jogo continua sem ninguém perceber porquê."],
    ["Protestos de toda a gente a {arb}; ele responde mostrando o relógio e a paciência a zero."],
    ["Invasão pacífica: um peregrino de mochila às costas atravessa o relvado a passo de caminhada.", "Ninguém o pára — nem ele sabe se vai a Fátima ou a Santiago de Compostela."],
    ["Um grupo de turistas entra no relvado, máquina fotográfica ao peito, e fotografa tudo.", "Baliza, bandeirola e até {arb}, que posa sem saber porquê. O jogo espera."]
  ],

  /* ---- INSÓLITAS LIGADAS AO LANCE (mexem no resultado) ---- */
  /* goal = sequências que TERMINAM em golo · miss = ocasião perdida pelo insólito */
  folcloreLance: {
    goal: [
      { build:["Canto batido para a área do {adv}...","O {gr} distrai-se com uma gaivota pousada no travessão..."],
        reveal:"...e {jog} aproveita a distração para marcar! Golo dos mais insólitos!", anim:"l_seagull_goal" },
      { build:["Sai o canto e levanta-se uma rajada de vento forte...","A bola ganha um efeito impossível a caminho da baliza..."],
        reveal:"...e entra directa, sem ninguém lhe tocar! Golo olímpico à conta do vento!", anim:"l_wind_goal" },
      { build:["{def} recebe tranquilo para atrasar ao seu guarda-redes...","...mas o relvado está encharcado e a bola trava..."],
        reveal:"...escorrega e serve {jog} para o golo mais fácil da carreira!", anim:"l_slip_goal" },
      { build:["Bola dividida à entrada da área, toda a gente a saltar...","...a bola bate num pé, bate noutro, ressalta três vezes..."],
        reveal:"...e enfia-se na baliza pelo meio da confusão! Golo pastelão, mas conta na mesma!", anim:"l_pinball_goal" }
    ],
    miss: [
      { build:["{jog} ganha as costas à defesa e fica isolado...","...mas um cão entra a correr no relvado!"],
        reveal:"...o árbitro pára tudo e a enorme ocasião do {clube} evapora-se na confusão.", anim:"l_dog_miss" },
      { build:["{jog} arma o remate em plena área do {adv}..."],
        reveal:"...e a bola FURA mesmo no momento do disparo! O lance morre ali, desinchado.", anim:"l_pop_miss" },
      { build:["Contra-ataque perigoso do {clube}, {jog} conduz para a baliza...","...quando os aspersores disparam de repente!"],
        reveal:"...a bola pára morta numa poça e a defesa alivia. Contra-ataque estragado pela rega.", anim:"l_sprinkler_miss" },
      { build:["{jog} prepara-se para rematar à baliza aberta...","...e uma galinha atravessa-lhe a frente!"],
        reveal:"...distrai-se, atira para as couves e fica a olhar para a galinha. Que desperdício.", anim:"l_chicken_miss" }
    ]
  }
};

/* ---- utilitários de escolha/preenchimento ---- */
function _relFill(s, ctx){ return String(s).replace(/\{(\w+)\}/g, (m,k)=> (ctx && ctx[k]!=null) ? ctx[k] : m); }
function _relPick(a){ return a[Math.floor(Math.random()*a.length)]; }
function _relPickN(a, n){ const c=a.slice(); const o=[]; n=Math.min(n, c.length);
  for(let i=0;i<n;i++){ const j=Math.floor(Math.random()*c.length); o.push(c.splice(j,1)[0]); } return o; }

/* Constrói uma sequência: 2-3 frases de construção + 1 desfecho (revelado no fim).
   kind: chave de RELATO.seq · branch: desfecho (goal/save/out/...) · ctx: substituições. */
function relatoSeq(kind, branch, ctx, opts){
  opts=opts||{};
  const K=RELATO.seq[kind]; if(!K)return null;
  const nBuild = opts.nBuild || (2 + Math.floor(Math.random()*2));      // 2 ou 3
  const build = _relPickN(K.build||[], nBuild).map(s=>_relFill(s,ctx));
  const rpool = K[branch] || [];
  const reveal = rpool.length ? _relFill(_relPick(rpool), ctx) : null;
  return { build, reveal };
}
function relatoFolclore(ctx){ const f=_relPick(RELATO.folclore)||[]; return f.map(s=>_relFill(s,ctx)); }
function relatoAmbient(key, ctx){ const p=(RELATO.ambient||{})[key]; return p? _relFill(_relPick(p),ctx) : ""; }
function relatoCaptainSub(){ const p=RELATO.captainSub||[]; return p.length?_relPick(p):""; }
/* Insólita ligada ao lance: branch "goal" (termina em golo) ou "miss" (ocasião perdida). */
function relatoLance(branch, ctx){
  const pool=((RELATO.folcloreLance||{})[branch])||[]; if(!pool.length)return null;
  const o=_relPick(pool);
  return { build:(o.build||[]).map(s=>_relFill(s,ctx)), reveal:o.reveal?_relFill(o.reveal,ctx):null, anim:o.anim||null };
}

if(typeof module!=="undefined" && module.exports){
  module.exports = { RELATO, relatoSeq, relatoFolclore, relatoAmbient, relatoLance, relatoCaptainSub, _relFill };
}
