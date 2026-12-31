"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — data.js  (CONFIGURAÇÃO — edita à vontade)
   Carregado ANTES do engine.js. Aqui acrescentas/alteras clubes,
   plantéis (jogadores fixos) e razões de despedimento, SEM mexer
   no motor. Depois de editar, recomeça a carreira para carregar.

   Posições válidas: GR, LD, DC, LE, MDC, MC, MD, ME, MO, ED, EE, PL
     GR=guarda-redes · LD/LE=laterais · DC=defesa central
     MDC=médio defensivo · MC=médio centro · MD/ME=médios ala
     MO=médio ofensivo · ED/EE=extremos · PL=ponta de lança
   Divisões: 0=Pró-Nacional · 1=Divisão de Honra · 2=1ª Divisão · 3=2ª Divisão
   ============================================================ */
const GAME_DATA = {

  /* ---- ESTATÍSTICAS DE UTILIZAÇÃO (opcional) ----
     Para saberes quantas pessoas jogaram e quantas temporadas começam.
     1) Cria uma conta gratuita em https://www.goatcounter.com (escolhe um "código", ex: "gestorfutebol")
     2) Cola aqui esse código. Deixa "" para desligar (não conta nada).
     Vês tudo no painel: CODIGO.goatcounter.com  (visitas + eventos "nova-carreira" e "nova-epoca"). */
  goatcounter: "nemecrui",

  /* ---- FEEDBACK / REPORTAR BUG (webhook) ----
     Recebe o feedback dos jogadores sem eles saírem do jogo nem se registarem.
     tipo: "discord" (webhook de um canal) ou "telegram" (bot).
       Discord : no canal → Definições → Integrações → Webhooks → Novo webhook → Copiar URL.
                 Cola esse URL em "webhook".
       Telegram: cria um bot no @BotFather, põe o TOKEN em "webhook" e o id do chat/canal em "chatId".
     "email" (opcional): se o envio falhar (sem net), abre o email já preenchido para este endereço. */
  feedback: {
    tipo: "discord",
    webhook: "https://discord.com/api/webhooks/1555331217774223490/7GlUwyR6XMO6Uy_qBL5-koqzn-dljZphn7Nh9mFTyPewCRQ_Wv1t653DfA_WJgGBgfdr",
    chatId: "",
    email: "ruimxavir@gmail.com"
  },

  /* ---- NOVIDADES (aparecem no painel 🔔 do jogo) ----
     Acrescenta uma linha no topo sempre que atualizares. A mais recente fica em cima.
     Formato: { data:"AAAA-MM-DD", texto:"O que mudou" } */
  novidades: [
    { data:"2026-12-19", texto:"🤝 Agora os clubes também te ligam quando tens clube! Se o teu trabalho der nas vistas (e nas boas épocas, no defeso), um clube maior pode ligar-te. Podes aceitar, recusar ou dizer «Vou falar com a minha direção»: pode ser que te renovem e reforcem a verba… ou que te mostrem a porta." },
    { data:"2026-12-19", texto:"📱 Novo telemóvel do mister (botão 📱 no topo). Recebes mensagens do presidente, do capitão, do adjunto, da claque, de agentes e até do treinador rival antes do dérbi, e respondes tu. Em «Vagas» vês os clubes sem treinador e podes candidatar-te. Mas cuidado: se tiveres clube e a tua direção souber, não vai gostar… e há jornalistas a ligar." },
    { data:"2026-12-19", texto:"📞 O telemóvel do mister! Quando és despedido já não tens logo clube à espera: ficas sem clube e as jornadas continuam sem ti. Quando um clube precisar de treinador, o presidente liga-te. Podes atender, recusar ou pedir tempo para pensar, e nunca ficas mais de 5 jornadas sem convite. Os outros clubes também mudam de treinador ao longo da época." },
    { data:"2026-12-19", texto:"☁️ Gravações na nuvem! Em Gravações → «Guardar na nuvem» entras só com o teu email (recebes um código, sem palavra-passe) e a tua carreira fica guardada na tua conta. Joga no telemóvel e continua no computador ou noutro telemóvel: o jogo sincroniza no fim de cada jornada e, se jogares nos dois lados, pergunta qual versão fica. É opcional: quem não quiser continua a jogar como sempre." },
    { data:"2026-12-19", texto:"💾 Gravações mais leves e seguras: agora ocupam cerca de 10 vezes menos espaço, o «Resto da época» ficou mais rápido e, se alguma vez não for possível gravar, o jogo avisa." },
    { data:"2026-12-19", texto:"☕ Já podes apoiar o jogo! O Gestor de Futebol continua grátis e sem anúncios. Se quiseres ajudar a mantê-lo, há um botão «Apoiar o jogo» no menu (Buy Me a Coffee). Obrigado a todos os que jogam! 💚" },
    { data:"2026-10-03", texto:"🎉 Tifos e festejos! Nos jogos grandes (dérbis, taça) a bancada faz uma coreografia em mosaico com as cores do clube. E cada golo traz uma comemoração diferente dos jogadores no mini-campo — corrida ao canto, deslize ou abraço de equipa." },
    { data:"2026-10-03", texto:"📣 O público reage! No mini-campo, a bancada ilumina-se e salta nas cores do clube quando marcas golo, e dá um «oooh» nos lances perigosos e penáltis falhados. Mais vida ao estádio." },
    { data:"2026-10-03", texto:"🏟️ Ambiente de estádio no mini-campo! Agora há bancada com público nas cores do clube (mais cheia nos clubes maiores e quando os adeptos estão contentes), uma bolsa de adeptos visitantes, e jogos à noite com holofotes. Junta-se ao piso e ao tempo que já tínhamos." },
    { data:"2026-10-02", texto:"⚽ Mini-campo no jogo ao vivo! Durante o jogo vês agora um campo visto de cima, com a bola a seguir a jogada e a piscar nos golos. O relvado muda conforme o piso do campo (relva, relva gasta, pelado/terra) e o tempo (enlameado à chuva). Respeita o botão de animações — se as desligares, o jogo continua só em texto." },
    { data:"2026-10-02", texto:"🌱 Relvados regionais! Cada campo tem agora o seu piso — relva, relva gasta ou pelado (terra) — e o tempo do dia (sol/nublado/chuva). Com chuva a relva fica enlameada. O piso vê-se na antevisão e tem efeito ligeiro: terrenos piores dão jogo mais pobre, mais desgaste e mais lesões. O pelado só existe na 1ª e 2ª divisão. Podes definir o campo de cada clube no data.js." },
    { data:"2026-10-01", texto:"🧑‍⚖️ Equipa de arbitragem! Cada jogo passa a ter um árbitro e dois assistentes, com características próprias (cartão fácil, caseiro, deixa jogar, despistado…) que influenciam de forma MODERADA cartões, descontos, penáltis e foras-de-jogo. Vês o trio na antevisão. Se a arbitragem te prejudicar mesmo, culpá-la na conferência agora cai bem nos adeptos — usada como desculpa, nem por isso. Podes ajustar a intensidade (moderada/suave/desligada) no painel." },
    { data:"2026-10-01", texto:"💬 A tua voz conta! Já podes reportar bugs, dar sugestões ou deixar a tua opinião sem sair do jogo nem te registares — toca no botão 💬 (canto inferior direito) ou em «Reportar bug / Sugestão» no painel. Lemos tudo e ajuda-nos a melhorar o jogo." },
    { data:"2026-09-18", texto:"🎤 Conferências de imprensa muito mais ricas: mais perguntas e respostas, com temas de tática e sobre jogadores pouco utilizados. Quando a pergunta é sobre um jogador, vês agora as estatísticas dele (jogos, golos, cartões e média de pontuação). E há um novo indicador — «Apoio dos adeptos» — no painel, mais volátil que a confiança da direção: sobe e desce com os resultados e com as respostas que dás nas conferências." },
    { data:"2026-09-18", texto:"👔 Equipa técnica: todas as equipas passam a ter treinador e adjuntos. Vês a tua equipa técnica no separador «Tática» e o treinador adversário na antevisão do jogo." },
    { data:"2026-09-13", texto:"🎬 Relato ao vivo com animações! Nos momentos-chave aparece agora uma pequena animação a ilustrar o lance: golo (com a rede a abanar e confete na cor do clube), penálti, livre, cabeça, isolado, contra-ataque, autogolo e golo no último minuto (90+), além de defesa, poste, bola para fora e cartão vermelho. Até o folclore ganhou vida — cão, gaivota, galinha e pato entram em campo. Podes ligar/desligar tudo no botão «Animações» do painel (respeita o 'reduzir movimento' do telemóvel)." },
    { data:"2026-08-17", texto:"📲 Agora é mais fácil instalar: aparece um convite para instalar o Gestor de Futebol como aplicação no telemóvel (com ícone próprio e ecrã inteiro). No iPhone há um guia passo a passo. Também tens sempre o botão «Instalar como aplicação» no painel." },
    { data:"2026-08-16", texto:"🧑‍💼 Chegou o treinador-mascote! Uma personagem que festeja nas conquistas, fala nas conferências de imprensa e fica desanimada nas derrotas — com a gravata na cor do teu clube." },
    { data:"2026-08-16", texto:"✨ Mais vida e dinamismo: os ecrãs entram em cascata, as barras e o dinheiro animam, os golos trazem tremor e confete nas cores do clube, e há celebração de ecrã inteiro quando és campeão, sobes de divisão ou ganhas uma taça. Podes ligar/desligar as animações no painel (respeita também o 'reduzir movimento' do telemóvel)." },
    { data:"2026-08-16", texto:"🧠 Progressão do treinador: ganhas XP a jogar, vencer, subir de divisão e desbloquear conquistas; sobes de nível (com licenças D→Pro) e ganhas pontos para desbloquear perks permanentes — Motivador, Tático e Formador. Vê tudo no botão «Treinador» do painel." },
    { data:"2026-08-16", texto:"🔁 Empréstimos mais realistas: clubes e jogadores recusam vir de divisões muito superiores ou quando são muito melhores do que o teu plantel — deixa de ser possível encher a equipa de reforços da divisão de topo." },
  ],

  /* ---- ALTERAR clubes já existentes (por sigla) ----
     Muda nome (n), cores (c1/c2) ou força (str, ~35-85). */
  clubs: {
    // "FER": { c1:"#c1121f", c2:"#111111" },
    // "TIB": { n:"ACDR Tibães", c1:"#111111", c2:"#ffffff" }
  },

  /* ---- PLANTÉIS REAIS ----
     Passaram para o ficheiro plantel.js (edita-os com tools/editor-plantel.html). */

  /* ---- EMBLEMAS dos clubes (só para quem autorizou) ----
     A chave é o NOME EXATO do clube (tal como aparece no jogo). O valor é o
     caminho para o ficheiro do emblema, dentro da pasta "crests/".
     - Usa de preferência SVG (nítido e leve) ou PNG quadrado com fundo transparente.
     - Quem NÃO estiver aqui continua com o losango das cores do clube.
     - Se o ficheiro faltar, o jogo volta automaticamente às cores (não fica vazio).
     Exemplo (o ficheiro de exemplo já existe em crests/exemplo.svg):
       "Cachapuz WLS": "crests/exemplo.svg" */
  crests: {
    // "Cachapuz WLS": "crests/cachapuz.svg",
    // "CD Maximinense": "crests/maximinense.png"
    "AD Oliveirense": "crests/AD_Oliveirense.png",
    "Sequeirense FC": "crests/Sequeirense_FC.png",
	"ACRD Arsenal Crespos": "crests/ArsenalCrespos.png",
	"GD Serzedelo": "crests/GD_Serzedelo.png",
	"CDC Viatodos": "crests/CDC_Viatodos.png",
	"Realense FC": "crests/Realense_FC.png",
	"GDU Torcatense": "crests/GDU_Torcatense.png",
	"GDU Torcatense \"B\"": "crests/GDU_Torcatense.png",
	"ACDR Oleiros": "crests/ACDR_Oleiros.png",
	"GD Adaúfe": "crests/GD_Adaufe.png",
	"Soarense SC": "crests/Soarense_SC.png",
	"GD Gemeos": "crests/GD_Gemeos.png",
	"FC Prazins Corvite": "crests/FC_Prazins_Corvite.png",
	"GDC Serafão": "crests/GDC_Serafão.png",
	"GCD Águias Negras Tabuadelo": "crests/GCD_Aguias_Negras_Tabuadelo.png",
	"FC Roriz": "crests/FC_Roriz.png",
	"Antas FC": "crests/Antas_FC.png",
	"ATL Cabeceirense": "crests/ATL_Cabeceirense.png",
	"AD Esposende": "crests/AD_Esposende.png",
	"Os Regadinhas": "crests/Os_Regadinhas.png",
	"GD Figueiredo": "crests/GD_Figueiredo.png",
	"MJ Póvoa": "crests/MJ_Povoa.png",
	"GD Guisande": "crests/GD_Guisande.png",
	"CD Maximinense": "crests/Maximinense.png",
	"Os Sandinenses GDRC": "crests/Os_Sandinenses.png"
	
  },

  /* ---- TREINADORES (nome do treinador e adjuntos por clube) ----
     A chave é o NOME EXATO do clube (tal como aparece no jogo), igual aos emblemas.
     Valor pode ser:
       • só o nome do treinador   →   "GD Gemeos": "Zé Manel",
       • nome + adjuntos          →   "GD Gemeos": { n:"Zé Manel", adjuntos:["Chico", "Toni"] }
     Quem NÃO estiver aqui recebe um nome gerado automaticamente.
     A tua equipa usa sempre o teu nome de treinador (o que escreveste ao começar). */
  treinadores: {
    // "GD Gemeos": "Nome do Treinador",
    // "FC Prazins Corvite": { n:"Nome do Treinador", adjuntos:["Adjunto 1", "Adjunto 2"] }
	"FC Prazins Corvite": { n:"Adriano Araújo", adjuntos:["Miguel Oliveira", "Marcos Pereira"] },
	"ATL Cabeceirense": { n:"Zé Rui Moreira", adjuntos:["Zé Henrique", "Nuno Costa", "Filipe Coelho", "Bernardino Salsinha"] },
	"AD Esposende": { n:"Paulo Pereira", adjuntos:["Mario Souto", "Daniel Vale", "Patrício Neves"] },
	"MJ Póvoa": {n:"Tita", adjuntos:["Hugo Fernandes"] },
	"GD Guisande": {n:"Fábio Ferreira", adjuntos:["João Ferreira"] },
	"CD Maximinense": {n:"Tiago Cerqueira", adjuntos:["João Costa", "Tiago Teixeira"] },
	"Os Sandinenses GDRC": {n:"José Faria", adjuntos:["José Ribeiro", "Tiago Silva", "Vítor Machado", "André Maçaira"] }
  },

  /* ---- ÓRGÃOS DE COMUNICAÇÃO (conferências de imprensa) ----
     Nas conferências, cada pergunta é feita por um órgão (com logótipo + nome).
     Já vêm 4 órgãos FICTÍCIOS por defeito (Tribuna Minhota, Rádio Cávado,
     Bola do Ave, Bracara TV). Quando um órgão REAL autorizar o nome/logo,
     acrescenta-o aqui e ele entra na rotação das conferências.
     Cada órgão:
       { nome:"...", tipo:"Jornal" | "Rádio" | "Televisão" | "Desporto",
         cor:"#hex",                         (cor do crachá, se não houver logo)
         logo:"media/ficheiro.png"           (imagem na pasta "media/", PNG ou SVG)
         // ou, em alternativa à imagem:
         svg:"<svg ...>...</svg>" }           (logótipo em SVG inline)
     Sem logo nem svg, mostra um crachá com as iniciais na cor "cor". */
  /* ---- PATROCÍNIOS ----
     11 da Jornada patrocinado (logo no cartão + mensagem no telemóvel do mister).
     Pôr ativo:true SÓ depois de o órgão autorizar por escrito o uso do nome e do logo. */
  patrocinios: {
    totw: { nome:"Remate Digital", logo:"media/remate_digital.png", ativo:true }   // autorizado por escrito
  },

  orgaos: [
    // { nome:"Correio do Exemplo", tipo:"Jornal", cor:"#c1121f", logo:"media/exemplo.png" }
    { nome:"Grande Área – Rádio Alto Ave", tipo:"Rádio", cor:"#0ea5e9", jornalista:"António Silva", logo:"media/radio_alto_ave.png" },
	{ nome:"AF Braga | 1ª Divisão Série F", tipo:"Jornal", cor:"#0ea5e9", logo:"media/serie_f.png" },
	{ nome:"Remate Digital", tipo:"Digital", cor:"#f97316", logo:"media/remate_digital.png", foco:"stats" }   // autorizado por escrito · só faz perguntas de tática e estatística
  ],

  /* ---- ARBITRAGEM ----
     Cada jogo tem um trio: 1 árbitro + 2 assistentes. Influência MODERADA e previsível
     (vês o árbitro na antevisão). Atributos 1–20:
       sev=severidade (cartão fácil) · crit=critério/competência · casa=caseirice (cede à bancada)
       vant=deixa jogar (vantagem) · desc=gestão de descontos · ego=protagonismo
     Assistentes: prec=precisão de fora-de-jogo · atencao=posicionamento.
     "fama" é a etiqueta mostrada na antevisão. Para já são fictícios; mais tarde entram nomes reais.
     Intensidade global: "moderada" (predef.) · "suave" · "off".  (o jogador também pode mudar no painel) */
  arbitragem: "moderada",
  arbitros: [
    { n:"António Faria",     fama:"cartão fácil",     sev:17, crit:12, casa:10, vant:7,  desc:11, ego:13,
      assist:[ {n:"Rui Matos", prec:11, atencao:12}, {n:"Hélder Dias", prec:13, atencao:10} ] },
    { n:"Jorge Mendonça",    fama:"deixa jogar",      sev:7,  crit:13, casa:9,  vant:17, desc:10, ego:8,
      assist:[ {n:"Paulo Sá", prec:13, atencao:13}, {n:"Nuno Lopes", prec:12, atencao:12} ] },
    { n:"Ricardo Catité",    fama:"caseiro",          sev:12, crit:10, casa:17, vant:10, desc:14, ego:12,
      assist:[ {n:"Tiago Alves", prec:10, atencao:11}, {n:"Bruno Reis", prec:9, atencao:10} ] },
    { n:"Paulo Bastos",      fama:"compensador",      sev:13, crit:11, casa:12, vant:9,  desc:12, ego:14,
      assist:[ {n:"André Cruz", prec:12, atencao:11}, {n:"Vítor Pena", prec:11, atencao:12} ] },
    { n:"Hélder Malheiro",   fama:"protagonista",     sev:14, crit:10, casa:11, vant:8,  desc:13, ego:18,
      assist:[ {n:"Diogo Sousa", prec:11, atencao:10}, {n:"Marco Lima", prec:10, atencao:11} ] },
    { n:"Nuno Quintas",      fama:"rigoroso e justo", sev:13, crit:18, casa:7,  vant:12, desc:10, ego:9,
      assist:[ {n:"Pedro Faria", prec:16, atencao:15}, {n:"Luís Gomes", prec:15, atencao:15} ] },
    { n:"Fernando Pité",     fama:"despistado",       sev:10, crit:6,  casa:12, vant:10, desc:12, ego:11,
      assist:[ {n:"Zé Carlos", prec:7, atencao:8}, {n:"Rúben Maia", prec:8, atencao:7} ] },
    { n:"Sérgio Antunes",    fama:"equilibrado",      sev:11, crit:13, casa:10, vant:11, desc:11, ego:10,
      assist:[ {n:"João Pinto", prec:13, atencao:12}, {n:"Carlos Sá", prec:12, atencao:13} ] }
  ],

  /* ---- TIPO DE CAMPO (relvado) ----
     Define o piso de cada clube por NOME. Valores: "relva" · "relva_gasta" · "pelado".
     Se um clube não estiver aqui, é sorteado automaticamente (clubes de divisões mais baixas
     têm mais relva gasta). O "pelado" (terra) só é permitido na 1ª e 2ª divisão.
     O tempo (sol/nublado/chuva) é sorteado por jogo; com chuva a relva fica enlameada.
     O piso tem efeito LIGEIRO: pior piso = jogo mais pobre, mais desgaste e mais lesões. */
  campos: {
    // "GD Gemeos": "pelado",
    // "FC Prazins Corvite": "relva_gasta"
	"Os Regadinhas": "pelado"
  },

  /* ---- ADICIONAR clubes novos a uma divisão ----
     Acrescenta ao fim da lista dessa divisão. Mantém, de preferência,
     um número PAR de equipas por divisão. Podes incluir um "roster". */
  addClubs: {
    // 3: [ {n:"Novo Clube FC", s:"NVC", str:44, c1:"#1d4ed8", c2:"#ffffff"} ]
  },

  /* ---- SUBSTITUIR toda uma divisão ----
     Se preencheres, substitui por completo os clubes dessa divisão. */
  divisions: {
    // 3: [ {n:"Clube A", s:"CLA", str:45, c1:"#c1121f", c2:"#ffffff"} ]
  },

  /* ---- RIVALIDADES / DÉRBIS (opcional) ----
     Define rivais por sigla; os jogos entre eles são "dérbis" (pesam mais na moral e na direção).
     Basta indicar um lado (fica automaticamente recíproco). O que não indicares é emparelhado automaticamente. */
  rivalidades: {
    // "TIB":"PAD",
    // "CAC":"FER"
  },

  /* ---- EVENTOS DE HISTÓRIA (juntam-se aos do jogo) ----
     Cartões com escolhas que aparecem durante a época. Tom livre (sérios ou bizarros).
       tone: "serio" | "bizarro"
       cond: "any" | "win" | "loss" | "draw" | "bigwin" | "bigloss" | "derby"   (quando aparece)
       young: true  → o {jogador} escolhido é um jovem do plantel
       text/result: podes usar {clube} {jogador} {rival} {treinador} {epoca}
       fx (efeitos da escolha): morale (moral), board (confiança direção), budget (€M), rep (reputação), chem (química)
     Exemplo:
       { tone:"bizarro", cond:"win", icon:"telemovel", title:"Desafio de dança viral",
         text:"O balneário do {clube} inventou uma dança de vitória.",
         choices:[ {label:"Gravar e publicar", result:"Virou febre nas redes!", fx:{rep:2, morale:3}},
                   {label:"Manter o foco",     result:"Trabalho primeiro.",     fx:{board:2}} ] } */
  eventos: [
  ],

  /* ---- RAZÕES de despedimento (juntam-se às do jogo) ---- */
  firingReasons: [
    // "A tua razão personalizada aqui."
	"O presidente descobriu que torces pelo rival.",
	"Vetaste o bolo de aniversário do reoupeiro.",
	"Apareceste bêbado no último treino.",
	"O afilhado do presidente jogou menos do que esperava."
  ]
};
