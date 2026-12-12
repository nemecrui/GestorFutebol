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
                    esc = escalão no editor (E estrela · T titular · S suplente · R reserva)
                    boneco: pele (1-6) · cabelo (preto, castanho, castanho-claro, ruivo, loiro, grisalho)
                            penteado (curto, risca, caracois, rapado, topete, moicano, careca, rabo, comprido, apanhado)
                            barba (nenhuma, barba, curta, bigode, cavanhaque)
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
  "AD Esposende": [
    {n:"Afonso Souto", p:"GR", idade:20, cabelo:"castanho-claro", penteado:"risca", barba:"cavanhaque", esc:"R", nivel:14},
    {n:"Tiago Coelho", p:"GR", idade:21, pele:3, cabelo:"preto", penteado:"topete", barba:"cavanhaque", esc:"S", nivel:15},
    {n:"Francisco Longras", p:"GR", idade:22, cabelo:"castanho", penteado:"curto", barba:"cavanhaque", esc:"T", nivel:17},
    {n:"José Rodrigues", p:"GR", idade:27, cabelo:"loiro", penteado:"risca", barba:"nenhuma", esc:"R", nivel:14},
    {n:"Rodrigo Ferreira", p:"LD", idade:19, cabelo:"castanho", penteado:"risca", barba:"cavanhaque", esc:"T", nivel:17},
    {n:"Ivo Rodrigues", p:"DC", idade:18, cabelo:"preto", penteado:"risca", barba:"cavanhaque", esc:"S", nivel:15},
    {n:"Christian Rocha", p:"DC", idade:21, pele:5, cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:17},
    {n:"Paulo Correia", p:"DC", idade:17, cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:17},
    {n:"Nuno Vasconcelos", p:"DC", idade:22, pele:3, cabelo:"castanho", penteado:"risca", barba:"curta", esc:"S", nivel:15},
    {n:"Jonathan Friedlander", p:"DC", idade:20, pele:2, cabelo:"loiro", penteado:"risca", barba:"nenhuma", esc:"R", nivel:14},
    {n:"Edvander Mecongo", p:"LE", idade:23, pele:6, cabelo:"preto", penteado:"curto", barba:"cavanhaque", esc:"T", nivel:17},
    {n:"Adérito Santos", p:"LE", idade:23, pele:6, cabelo:"preto", penteado:"topete", barba:"nenhuma", esc:"R", nivel:14},
    {n:"Sérgio Azevedo", p:"MDC", idade:24, pele:3, cabelo:"castanho", penteado:"risca", barba:"curta", esc:"S", nivel:15},
    {n:"Pazito", p:"MC", idade:22, cabelo:"castanho", penteado:"risca", barba:"nenhuma", esc:"T", nivel:17},
    {n:"Simão Silva", p:"MC", idade:18, pele:3, cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"R", nivel:14},
    {n:"Tiago Torres", p:"MD", idade:23, pele:3, cabelo:"preto", penteado:"risca", barba:"barba", esc:"T", nivel:17},
    {n:"Zé Pedro", p:"MD", idade:20, pele:3, cabelo:"preto", penteado:"risca", barba:"curta", esc:"T", nivel:17},
    {n:"Diogo Soares", p:"ME", idade:20, pele:3, cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:17},
    {n:"Raul Araújo", p:"MO", idade:21, pele:4, cabelo:"castanho", penteado:"risca", barba:"cavanhaque", esc:"T", nivel:17},
    {n:"João Avelino", p:"MO", idade:17, pele:3, cabelo:"castanho", penteado:"curto", barba:"nenhuma", esc:"S", nivel:15},
    {n:"Lucas França", p:"MO", idade:27, pele:4, cabelo:"preto", penteado:"risca", barba:"curta", esc:"T", nivel:17},
    {n:"João Correia", p:"ED", idade:19, pele:2, cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"S", nivel:14},
    {n:"Guilherme Reis", p:"ED", idade:21, pele:2, cabelo:"castanho", penteado:"risca", barba:"nenhuma", esc:"T", nivel:16},
    {n:"Tomás Pinto", p:"EE", idade:23, pele:2, cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"S", nivel:14},
    {n:"Renato Faria", p:"PL", idade:18, pele:2, cabelo:"preto", penteado:"risca", barba:"cavanhaque", esc:"S", nivel:14},
    {n:"Danilo Azevedo", p:"PL", idade:22, pele:6, cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:16},
    {n:"Alexandre Pinto", p:"PL", idade:20, pele:2, cabelo:"preto", penteado:"risca", barba:"cavanhaque", esc:"E", nivel:18},
    {n:"Omar Eraslan", p:"PL", idade:19, pele:2, cabelo:"castanho", penteado:"risca", barba:"cavanhaque", esc:"R", nivel:13},
    {n:"Bernardo Coelho", p:"ED", idade:26, pele:3, cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"R", nivel:13}
  ],
  "AD Oliveirense": [
    {n:"Diogo Martins", p:"GR", idade:19, cabelo:"preto", penteado:"topete", esc:"R", nivel:14},
    {n:"Marco Ferreira", p:"GR", idade:24, cabelo:"preto", barba:"nenhuma", esc:"S", nivel:15},
    {n:"Rafa", p:"GR", idade:36, cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:17},
    {n:"José Soares", p:"LD", idade:20, cabelo:"preto", penteado:"caracois", barba:"nenhuma", esc:"T", nivel:17},
    {n:"Lucas Pereira", p:"LD", idade:26, penteado:"topete", barba:"nenhuma", esc:"S", nivel:15},
    {n:"Gil Castro", p:"DC", idade:34, cabelo:"preto", penteado:"curto", barba:"barba", esc:"T", nivel:16},
    {n:"Miguel Orlando", p:"DC", idade:29, cabelo:"preto", penteado:"topete", esc:"T", nivel:16},
    {n:"Rui Costa", p:"DC", idade:35, cabelo:"preto", penteado:"curto", barba:"barba", esc:"S", nivel:14},
    {n:"João Barros", p:"LE", idade:29, pele:4, cabelo:"preto", penteado:"topete", barba:"nenhuma", esc:"T", nivel:16},
    {n:"Talocha", p:"LE", idade:37, pele:3, cabelo:"preto", penteado:"curto", barba:"curta", esc:"T", nivel:16},
    {n:"Joshua Gallagher", p:"LE", idade:18, pele:2, cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"R", nivel:13},
    {n:"Nuno Ferreira", p:"MD", idade:30, cabelo:"preto", penteado:"topete", barba:"curta", esc:"T", nivel:16},
    {n:"Bruno Barbosa", p:"MDC", idade:35, pele:4, cabelo:"preto", penteado:"topete", barba:"barba", esc:"S", nivel:14},
    {n:"João Araújo", p:"MDC", idade:19, cabelo:"castanho", penteado:"topete", barba:"nenhuma", esc:"R", nivel:13},
    {n:"Francisco Duarte", p:"MC", idade:19, pele:2, cabelo:"preto", penteado:"topete", barba:"nenhuma", esc:"R", nivel:13},
    {n:"Renato Silva", p:"ME", idade:24, pele:4, cabelo:"preto", penteado:"curto", barba:"cavanhaque", esc:"T", nivel:16},
    {n:"Rui Jorge", p:"MO", idade:31, cabelo:"preto", penteado:"curto", barba:"curta", esc:"S", nivel:14},
    {n:"Diogo Júnior", p:"MO", idade:29, penteado:"risca", barba:"curta", esc:"T", nivel:16},
    {n:"João Pinto", p:"MO", idade:23, pele:3, cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"S", nivel:14},
    {n:"Vitó", p:"ME", idade:27, pele:3, cabelo:"preto", penteado:"curto", barba:"cavanhaque", esc:"S", nivel:14},
    {n:"Paulo Pinto", p:"PL", idade:26, cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:16},
    {n:"Nuno Silva", p:"ED", idade:28, pele:3, cabelo:"preto", penteado:"curto", barba:"curta", esc:"S", nivel:14},
    {n:"Paulinho", p:"EE", idade:29, cabelo:"preto", penteado:"curto", barba:"curta", esc:"S", nivel:14},
    {n:"Kuku Fidelis", p:"EE", idade:27, pele:6, cabelo:"preto", penteado:"topete", barba:"barba", esc:"E", nivel:18},
    {n:"Pedrinho", p:"EE", idade:29, cabelo:"preto", penteado:"topete", barba:"barba", esc:"S", nivel:14}
  ],
  "CD Maximinense": [
    {n:"Marcos Ferreira", p:"GR", idade:39, altura:180, pele:5, cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:12, attrs:{pas:20, des:20, pos:20, vel:20, res:20, for:20, rea:20, gr:20}}
  ],
  "GD Gemeos": [
    {n:"Matheus Jesus", p:"GR", idade:22, esc:"T", nivel:13},
    {n:"Micoli Micoli", p:"GR", idade:25, esc:"T", nivel:13},
    {n:"Filipe Vizela", p:"GR", idade:22, esc:"T", nivel:13},
    {n:"Fábio Neves", p:"DC", idade:22, esc:"T", nivel:13},
    {n:"Vítor Oliveira", p:"DC", idade:25, esc:"T", nivel:13},
    {n:"Rodriguo Miranda", p:"DC", idade:19, esc:"T", nivel:13},
    {n:"Fábio Leite", p:"DC", idade:33, esc:"T", nivel:12},
    {n:"Zezé Pereira", p:"DC", idade:24, esc:"T", nivel:12},
    {n:"Zé Rui", p:"LE", idade:19, esc:"T", nivel:12},
    {n:"Mário Braz", p:"LD", idade:22, esc:"T", nivel:12},
    {n:"Martim Machado", p:"LD", idade:19, esc:"T", nivel:12},
    {n:"Tiago Mendes", p:"MC", idade:22, esc:"T", nivel:12},
    {n:"Léo Silva", p:"MC", idade:24, esc:"T", nivel:12},
    {n:"Augustin Gonzalez", p:"MC", idade:16, esc:"T", nivel:12},
    {n:"Samu Chilulo", p:"MC", idade:23, esc:"T", nivel:12},
    {n:"Bruninho Lima", p:"MC", idade:23, esc:"T", nivel:12},
    {n:"Tiago Trigo", p:"MDC", idade:29, esc:"T", nivel:12},
    {n:"Tiago Areu", p:"MO", idade:24, esc:"T", nivel:12},
    {n:"Luis Oliveira", p:"EE", idade:26, esc:"T", nivel:12},
    {n:"Pedro Faria", p:"ED", idade:22, esc:"T", nivel:12},
    {n:"António Ricas", p:"PL", idade:24, esc:"T", nivel:12},
    {n:"Ângelo Faria", p:"PL", idade:24, esc:"T", nivel:12},
    {n:"Joenderson Barbosa", p:"PL", idade:30, esc:"T", nivel:12}
  ],
  "FC Prazins Corvite": [
    {n:"Fábio Freitas", p:"GR", idade:24, esc:"T", nivel:11},
    {n:"Pedro Pereira", p:"GR", idade:19, esc:"T", nivel:11},
    {n:"Rodrigo Machado", p:"GR", idade:18, esc:"T", nivel:11},
    {n:"Gonçalo Ferreira", p:"DC", idade:24, esc:"T", nivel:11},
    {n:"Leonel Batista", p:"DC", idade:26, esc:"T", nivel:11},
    {n:"João Mendes", p:"LD", idade:23, esc:"T", nivel:11},
    {n:"Hélder Ribeiro", p:"DC", idade:26, esc:"T", nivel:10},
    {n:"Leandro Silva", p:"LE", idade:26, esc:"T", nivel:10},
    {n:"João Twix", p:"LE", idade:25, esc:"T", nivel:10},
    {n:"Luís Alves", p:"LD", idade:22, esc:"T", nivel:10},
    {n:"Álvaro Silva", p:"DC", idade:39, esc:"T", nivel:10},
    {n:"Gonçalo Gouveia", p:"MC", idade:23, esc:"T", nivel:10},
    {n:"Lucas Martin", p:"MC", idade:31, esc:"T", nivel:10},
    {n:"Luís Fernandes", p:"MDC", idade:21, esc:"T", nivel:10},
    {n:"Josué Pereira", p:"MDC", idade:24, esc:"T", nivel:10},
    {n:"Ricardo Ribeiro", p:"MC", idade:26, esc:"T", nivel:10},
    {n:"Miguel Jordão", p:"MC", idade:28, esc:"T", nivel:10},
    {n:"Leandro Pinheiro", p:"MC", idade:39, esc:"T", nivel:10},
    {n:"Rui Trina", p:"ED", idade:29, esc:"T", nivel:10},
    {n:"Samuel Costa", p:"EE", idade:23, esc:"T", nivel:10},
    {n:"César Freitas", p:"PL", idade:25, esc:"T", nivel:10},
    {n:"José Gabriel", p:"PL", idade:20, esc:"T", nivel:10},
    {n:"Bruno Meira", p:"ED", idade:27, esc:"T", nivel:10},
    {n:"Zé Marco", p:"EE", idade:31, esc:"T", nivel:10},
    {n:"Rui Fernandes", p:"PL", idade:33, esc:"T", nivel:10}
  ],
  "ATL Cabeceirense": [
    {n:"Rafael Basto", p:"GR", idade:31, esc:"T", nivel:13},
    {n:"Diogo Martins", p:"GR", idade:26, esc:"T", nivel:13},
    {n:"Afonso Andrade", p:"GR", idade:18, esc:"T", nivel:13},
    {n:"Sérgio Teixeira", p:"LD", idade:19, esc:"T", nivel:13},
    {n:"Cândido", p:"LE", idade:22, esc:"T", nivel:13},
    {n:"João Leite", p:"DC", idade:24, esc:"T", nivel:13},
    {n:"Zé Pedro", p:"DC", idade:36, esc:"T", nivel:13},
    {n:"Júlio Oliveira", p:"LD", idade:18, esc:"T", nivel:13},
    {n:"Daniel Oliveira", p:"DC", idade:28, esc:"T", nivel:13},
    {n:"Tiago Gonçalves", p:"DC", idade:22, esc:"T", nivel:13},
    {n:"Zé Nuno", p:"LE", idade:30, esc:"T", nivel:13},
    {n:"António Lopes", p:"ME", idade:35, esc:"T", nivel:13},
    {n:"Fábio Leite", p:"MC", idade:30, esc:"T", nivel:13},
    {n:"Dany Gonçalves", p:"MDC", idade:36, esc:"T", nivel:13},
    {n:"Tiago Silva", p:"MDC", idade:25, esc:"T", nivel:13},
    {n:"Gustavo Pacheco", p:"MC", idade:22, esc:"T", nivel:13},
    {n:"Luís Arada", p:"MC", idade:24, esc:"T", nivel:13},
    {n:"João Miguel", p:"MC", idade:44, esc:"T", nivel:13},
    {n:"Ivan Portilha", p:"MO", idade:27, esc:"T", nivel:13},
    {n:"Paulo Castro", p:"MO", idade:30, esc:"T", nivel:13},
    {n:"André Kofi", p:"ED", idade:26, esc:"T", nivel:12},
    {n:"Chipy", p:"PL", idade:32, esc:"T", nivel:12},
    {n:"Daniel Silva", p:"PL", idade:28, esc:"T", nivel:12},
    {n:"Diogo Luís", p:"EE", idade:25, esc:"T", nivel:12},
    {n:"Fábio Barroso", p:"PL", idade:18, esc:"T", nivel:12},
    {n:"Miguel Pinto", p:"EE", idade:19, esc:"T", nivel:12}
  ],
  "Cachapuz WLS": [
    {n:"Tiago Pinto", p:"GR", idade:40, cabelo:"castanho", penteado:"curto", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Henrique Pizzarro", p:"GR", idade:40, cabelo:"grisalho", penteado:"curto", barba:"nenhuma", esc:"S", nivel:8},
    {n:"Rui Xavier", p:"LD", idade:40, pele:3, cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"E", nivel:12, attrs:{vel:17}},
    {n:"Luís Pereira", p:"LD", cabelo:"grisalho", penteado:"curto", barba:"nenhuma", esc:"S", nivel:8},
    {n:"Alvaro Araújo", p:"LE", cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Vicente Pereira", p:"LE", esc:"S", nivel:8},
    {n:"Gabriel Teixeira", p:"DC", pele:5, cabelo:"preto", penteado:"rapado", barba:"barba", esc:"R", nivel:7},
    {n:"Gonçalo Martins", p:"DC", cabelo:"preto", penteado:"risca", barba:"cavanhaque", esc:"T", nivel:10},
    {n:"Leonardo Vitoria", p:"DC", cabelo:"preto", penteado:"caracois", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Tiago Veiga", p:"MDC", cabelo:"preto", penteado:"caracois", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Rui Francisco", p:"MDC", cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:10},
    {n:"João Lopes", p:"MC", cabelo:"loiro", penteado:"curto", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Domingos Barroso", p:"MC", cabelo:"grisalho", penteado:"risca", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Ana Lopes", p:"MC", cabelo:"preto", penteado:"comprido", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Susana Feio", p:"MC", cabelo:"loiro", penteado:"comprido", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Pedro Carvalho", p:"MD", cabelo:"grisalho", penteado:"curto", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Luís Ferreira", p:"ME", cabelo:"grisalho", penteado:"risca", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Duarte Pinto", p:"ME", cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Filipa Rebelo", p:"MO", cabelo:"ruivo", penteado:"comprido", barba:"nenhuma", esc:"T", nivel:10},
    {n:"Pedro Magalhães", p:"MO", cabelo:"preto", penteado:"careca", barba:"nenhuma", esc:"T", nivel:10},
    {n:"André Calçada", p:"ED", cabelo:"preto", penteado:"topete", barba:"nenhuma", esc:"T", nivel:9},
    {n:"Agostinho Costa", p:"EE", cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:9},
    {n:"Narciso Batista", p:"PL", cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:9},
    {n:"Sérgio Melo", p:"PL", cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:9},
    {n:"António Miranda", p:"PL", cabelo:"grisalho", penteado:"risca", barba:"nenhuma", esc:"T", nivel:9}
  ],
  "SuperBraga": [
    {n:"Victor Fernandes", p:"GR", cabelo:"grisalho", penteado:"risca", barba:"nenhuma", esc:"T", nivel:8},
    {n:"Zé Gusman", p:"GR", altura:189, cabelo:"preto", penteado:"topete", barba:"curta", esc:"T", nivel:8},
    {n:"Hugo Pinto", p:"DC", pele:3, cabelo:"loiro", penteado:"risca", barba:"nenhuma", esc:"T", nivel:8},
    {n:"Nuno Pinto", p:"DC", cabelo:"loiro", penteado:"risca", barba:"bigode", esc:"T", nivel:8},
    {n:"Pirata", p:"LD", altura:169, pele:3, cabelo:"preto", penteado:"rapado", barba:"nenhuma", esc:"T", nivel:8},
    {n:"Artur Monteiro", p:"LE", cabelo:"grisalho", penteado:"curto", barba:"curta", esc:"T", nivel:8},
    {n:"Nuno Santos", p:"LE", cabelo:"preto", penteado:"topete", barba:"nenhuma", esc:"T", nivel:8},
    {n:"Joni", p:"MC", esc:"T", nivel:8},
    {n:"Jorge Sousa", p:"MDC", cabelo:"castanho", penteado:"caracois", barba:"nenhuma", esc:"T", nivel:8},
    {n:"Jota Castro", p:"DC", cabelo:"grisalho", penteado:"risca", barba:"nenhuma", esc:"T", nivel:8},
    {n:"Luís Mico", p:"GR", pele:3, cabelo:"preto", penteado:"risca", barba:"curta", esc:"T", nivel:8},
    {n:"Rui Xavier", p:"LD", altura:160, pele:2, cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:8, attrs:{des:18, pos:15, vel:20}},
    {n:"David Rodrigues", p:"MD", pele:3, cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:8},
    {n:"Miguel Rodrigues", p:"MO", cabelo:"preto", penteado:"risca", barba:"curta", esc:"T", nivel:8},
    {n:"Ricardo Machado", p:"PL", cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:8, attrs:{rem:19}},
    {n:"Bruno Brandão", p:"MC", cabelo:"loiro", penteado:"careca", barba:"nenhuma", esc:"T", nivel:8, attrs:{rem:17, cru:17, pas:19, dri:18, pos:18}},
    {n:"Miguel Gonçalves", p:"MC", pele:1, cabelo:"preto", penteado:"risca", barba:"curta", esc:"T", nivel:8},
    {n:"João Vaz", p:"MO", cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:8},
    {n:"Berto Pinhão", p:"MDC", pele:2, cabelo:"preto", penteado:"risca", barba:"curta", esc:"T", nivel:8},
    {n:"Cláudio Correia", p:"MD", altura:163, cabelo:"grisalho", penteado:"careca", barba:"nenhuma", esc:"T", nivel:8},
    {n:"Nuno Alpoim", p:"MC", cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:7},
    {n:"Igor", p:"PL", cabelo:"loiro", penteado:"risca", barba:"nenhuma", esc:"T", nivel:7},
    {n:"Bruno Caravana", p:"ME", cabelo:"preto", penteado:"curto", barba:"nenhuma", esc:"T", nivel:7},
    {n:"Carlos Vaz", p:"MC", cabelo:"castanho-claro", penteado:"risca", barba:"nenhuma", esc:"T", nivel:7},
    {n:"Rodrigo", p:"EE", pele:3, cabelo:"preto", penteado:"caracois", barba:"nenhuma", esc:"T", nivel:7},
    {n:"Paulo Paraíso", p:"ME", cabelo:"preto", penteado:"risca", barba:"nenhuma", esc:"T", nivel:7},
    {n:"Lininho 1", p:"PL", cabelo:"grisalho", penteado:"curto", barba:"curta", esc:"T", nivel:7, attrs:{rem:20, cab:20, cru:20, pas:20, dri:20}}
  ],
  "Os Regadinhas": [
    {n:"Jéssica", p:"GR", idade:18, esc:"T", nivel:9},
    {n:"Barbosa", p:"LD", idade:18, esc:"T", nivel:9},
    {n:"Catarina", p:"LE", idade:18, esc:"T", nivel:9},
    {n:"Mikas", p:"DC", idade:18, esc:"T", nivel:9},
    {n:"Soraia", p:"DC", idade:18, esc:"T", nivel:9},
    {n:"Soraia", p:"MC", idade:18, esc:"T", nivel:9},
    {n:"Clea", p:"MC", idade:18, esc:"T", nivel:9},
    {n:"Bibas", p:"MD", idade:18, esc:"T", nivel:8},
    {n:"Clarinha", p:"PL", idade:18, esc:"T", nivel:8}
  ]
};
