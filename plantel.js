"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — plantel.js  (PLANTÉIS REAIS + EQUIPAS FEMININAS)
   Carregado logo a seguir ao data.js. Podes editar à mão, mas o mais
   fácil é usar o editor local: abre tools/editor-plantel.html no Chrome/Edge.
   O editor reescreve este ficheiro inteiro quando carregas em "Guardar".
   ============================================================ */
/* ---- PLANTÉIS REAIS de um clube (por NOME EXATO do clube) ----
   Só para clubes que autorizem nomes reais. A chave é o nome do clube tal como aparece no jogo.
   Cada jogador: { n:"Nome", p:"POSIÇÃO", ...opcionais }
     Obrigatórios:  n = nome · p = posição
     Opcionais:     idade (15-42) · altura (em cm) · nivel (1-20, força geral do jogador)
                    attrs = { código:1-20, ... }  → força atributos específicos
   POSIÇÕES: GR · LD · DC · LE · MDC · MC · MD · ME · MO · ED · EE · PL
   ATRIBUTOS (códigos): rem=Remate cab=Cabeceamento cru=Cruzamento pas=Passe dri=Drible
     des=Desarme mar=Marcação pos=Posicionamento vel=Velocidade res=Resistência for=Força
     rea=Reação cri=Criatividade agr=Agressividade pen=Penáltis liv=Livres gr=Guarda-redes
   Notas: não precisas de listar 27 jogadores — o resto é preenchido automaticamente (com pelo
     menos 3 GR). Se não indicares idade/altura/attrs, são gerados ao nível do clube.
   Recomeça a carreira depois de editar. */

/* Equipas femininas (nome exato do clube): textos no feminino e suplentes gerados com nomes femininos. */
GAME_DATA.femininas = ["Os Regadinhas"];

GAME_DATA.rosters = {
    "Cachapuz WLS": [
      {n:"Tiago Pinto", p:"GR"},
      {n:"Henrique Pizzarro", p:"GR"},
      {n:"Rui Xavier", p:"LD"},
      {n:"Luís Pereira", p:"LD"},
      {n:"Alvaro Araújo", p:"LE"},
      {n:"Vicente Pereira", p:"LE"},
      {n:"Gabriel Teixeira", p:"DC"},
      {n:"Gonçalo Martins", p:"DC"},
      {n:"Leonardo Vitoria", p:"DC"},
      {n:"Tiago Veiga", p:"MDC"},
      {n:"Rui Francisco", p:"MDC"},
      {n:"João Lopes", p:"MC"},
      {n:"Domingos Barroso", p:"MC"},
      {n:"Ana Lopes", p:"MC"},
      {n:"Susana Feio", p:"MC"},
      {n:"Pedro Carvalho", p:"MD"},
      {n:"Luís Ferreira", p:"ME"},
      {n:"Duarte Pinto", p:"ME"},
      {n:"Filipa Rebelo", p:"MO"},
      {n:"Pedro Magalhães", p:"MO"},
      {n:"André Calçada", p:"ED"},
      {n:"Agostinho Costa", p:"EE"},
      {n:"Narciso Batista", p:"PL"},
      {n:"Sérgio Melo", p:"PL"},
      {n:"António Miranda", p:"PL"}
    ],
    "CD Maximinense": [
      {n:"Marcos Ferreira", p:"GR", idade:39, altura:180, nivel:20, attrs:{pas:20, des:20, pos:20, vel:20, res:20, for:20, rea:20, gr:20}}
    ],
    "SuperBraga": [
      {n:"Victor Fernandes", p:"GR"},
      {n:"Zé Gusman", p:"GR", altura:189},
      {n:"Hugo Pinto", p:"DC"},
      {n:"Nuno Pinto", p:"DC"},
      {n:"Pirata", p:"LD", altura:169},
      {n:"Artur Monteiro", p:"LE"},
      {n:"Nuno Santos", p:"LE"},
      {n:"Joni", p:"MC"},
      {n:"Jorge Sousa", p:"MDC"},
      {n:"Jota Castro", p:"DC"},
      {n:"Luís Mico", p:"GR"},
      {n:"Rui Xavier", p:"LD", altura:160, attrs:{des:18, pos:15, vel:20}},
      {n:"David Rodrigues", p:"MD"},
      {n:"Miguel Rodrigues", p:"MO"},
      {n:"Ricardo Machado", p:"PL", attrs:{rem:19}},
      {n:"Bruno Brandão", p:"MC", attrs:{rem:17, cru:17, pas:19, dri:18, pos:18}},
      {n:"Miguel Gonçalves", p:"MC"},
      {n:"João Vaz", p:"MO"},
      {n:"Berto Pinhão", p:"MDC"},
      {n:"Cláudio Correia", p:"MD", altura:163},
      {n:"Nuno Alpoim", p:"MC"},
      {n:"Igor", p:"PL"},
      {n:"Bruno Caravana", p:"ME"},
      {n:"Carlos Vaz", p:"MC"},
      {n:"Rodrigo", p:"EE"},
      {n:"Paulo Paraíso", p:"ME"},
      {n:"Lininho 1", p:"PL", attrs:{rem:20, cab:20, cru:20, pas:20, dri:20}}
    ],
	"FC Prazins Corvite": [
		{n:"Fábio Freitas", p:"GR", idade:24},
		{n:"Pedro Pereira", p:"GR", idade:19},
		{n:"Rodrigo Machado", p:"GR", idade:18},
		{n:"Gonçalo Ferreira", p:"DC", idade:24},
		{n:"Leonel Batista", p:"DC", idade:26},
		{n:"João Mendes", p:"LD", idade:23},
		{n:"Hélder Ribeiro", p:"DC", idade:26},
		{n:"Leandro Silva", p:"LE", idade:26},
		{n:"João Twix", p:"LE", idade:25},
		{n:"Luís Alves", p:"LD", idade:22},
		{n:"Álvaro Silva", p:"DC", idade:39},
		{n:"Gonçalo Gouveia", p:"MC", idade:23},
		{n:"Lucas Martin", p:"MC", idade:31},
		{n:"Luís Fernandes", p:"MDC", idade:21},
		{n:"Josué Pereira", p:"MDC", idade:24},
		{n:"Ricardo Ribeiro", p:"MC", idade:26},
		{n:"Miguel Jordão", p:"MC", idade:28},
		{n:"Leandro Pinheiro", p:"MC", idade:39},
		{n:"Rui Trina", p:"ED", idade:29},
		{n:"Samuel Costa", p:"EE", idade:23},
		{n:"César Freitas", p:"PL", idade:25},
		{n:"José Gabriel", p:"PL", idade:20},
		{n:"Bruno Meira", p:"ED", idade:27},
		{n:"Zé Marco", p:"EE", idade:31},
		{n:"Rui Fernandes", p:"PL", idade:33}
	],
    "GD Gemeos":[
		{n:"Matheus Jesus", p:"GR", idade:22},
		{n:"Micoli Micoli", p:"GR", idade:25},
		{n:"Filipe Vizela", p:"GR", idade:22},
		{n:"Fábio Neves", p:"DC", idade:22},
		{n:"Vítor Oliveira", p:"DC", idade:25},
		{n:"Rodriguo Miranda", p:"DC", idade:19},
		{n:"Fábio Leite", p:"DC", idade:33},
		{n:"Zezé Pereira", p:"DC", idade:24},
		{n:"Zé Rui", p:"LE", idade:19},
		{n:"Mário Braz", p:"LD", idade:22},
		{n:"Martim Machado", p:"LD", idade:19},
		{n:"Tiago Mendes", p:"MC", idade:22},
		{n:"Léo Silva", p:"MC", idade:24},
		{n:"Augustin Gonzalez", p:"MC", idade:16},
		{n:"Samu Chilulo", p:"MC", idade:23},
		{n:"Bruninho Lima", p:"MC", idade:23},
		{n:"Tiago Trigo", p:"MDC", idade:29},
		{n:"Tiago Areu", p:"MO", idade:24},
		{n:"Luis Oliveira", p:"EE", idade:26},
		{n:"Pedro Faria", p:"ED", idade:22},
		{n:"António Ricas", p:"PL", idade:24},
		{n:"Ângelo Faria", p:"PL", idade:24},
		{n:"Joenderson Barbosa", p:"PL", idade:30}
	],
	"ATL Cabeceirense":[
		{n:"Rafael Basto", p:"GR", idade:31},
		{n:"Diogo Martins", p:"GR", idade:26},
		{n:"Afonso Andrade", p:"GR", idade:18},
		{n:"Sérgio Teixeira", p:"LD", idade:19},
		{n:"Cândido", p:"LE", idade:22},
		{n:"João Leite", p:"DC", idade:24},
		{n:"Zé Pedro", p:"DC", idade:36},
		{n:"Júlio Oliveira", p:"LD", idade:18},
		{n:"Daniel Oliveira", p:"DC", idade:28},
		{n:"Tiago Gonçalves", p:"DC", idade:22},
		{n:"Zé Nuno", p:"LE", idade:30},
		{n:"António Lopes", p:"ME", idade:35},
		{n:"Fábio Leite", p:"MC", idade:30},
		{n:"Dany Gonçalves", p:"MDC", idade:36},
		{n:"Tiago Silva", p:"MDC", idade:25},
		{n:"Gustavo Pacheco", p:"MC", idade:22},
		{n:"Luís Arada", p:"MC", idade:24},
		{n:"João Miguel", p:"MC", idade:44},
		{n:"Ivan Portilha", p:"MO", idade:27},
		{n:"Paulo Castro", p:"MO", idade:30},
		{n:"André Kofi", p:"ED", idade:26},
		{n:"Chipy", p:"PL", idade:32},
		{n:"Daniel Silva", p:"PL", idade:28},
		{n:"Diogo Luís", p:"EE", idade:25},
		{n:"Fábio Barroso", p:"PL", idade:18},
		{n:"Miguel Pinto", p:"EE", idade:19}
	],
	"AD Esposende": [
		{n:"Afonso Souto", p:"GR", idade:20},
		{n:"Tiago Coelho", p:"GR", idade:21},
		{n:"Francisco Longras", p:"GR", idade:22},
		{n:"Gonçalo Faneco", p:"DC", idade:22},
		{n:"Rodrigo Ferreira", p:"LD", idade:19},
		{n:"Ivo Rodrigues", p:"DC", idade:18},
		{n:"Christian Rocha", p:"DC", idade:21},
		{n:"Paulo Correia", p:"DC", idade:17},
		{n:"Nuno Vasconcelos", p:"DC", idade:22},
		{n:"Edvander Mecongo", p:"LE", idade:23},
		{n:"Adérito Santos", p:"LE", idade:23},
		{n:"Tiago Torres", p:"MD", idade:23},
		{n:"Sérgio Azevedo", p:"MC", idade:24},
		{n:"Pazito", p:"MC", idade:22},
		{n:"Simão Silva", p:"MC", idade:18},
		{n:"Raul Araújo", p:"MO", idade:21},
		{n:"Diogo Soares", p:"ME", idade:20},
		{n:"Renato Faria", p:"PL", idade:18},
		{n:"João Correia", p:"ED", idade:19},
		{n:"Tomás Pinto", p:"EE", idade:23},
		{n:"Guilherme Reis", p:"ED", idade:21},
		{n:"Santiago Faria", p:"ED", idade:20},
		{n:"José Silva", p:"MD", idade:20},
		{n:"Danilo Azevedo", p:"PL", idade:22},
		{n:"Alexandre Pinto", p:"PL", idade:20}
	],
	"Os Regadinhas": [
		{n:"Jéssica", p:"GR", idade:18},
		{n:"Barbosa", p:"LD", idade:18},
		{n:"Catarina", p:"LE", idade:18},
		{n:"Mikas", p:"DC", idade:18},
		{n:"Soraia", p:"DC", idade:18},
		{n:"Soraia", p:"MC", idade:18},
		{n:"Clea", p:"MC", idade:18},
		{n:"Bibas", p:"MD", idade:18},
		{n:"Clarinha", p:"PL", idade:18}
	]
  };
