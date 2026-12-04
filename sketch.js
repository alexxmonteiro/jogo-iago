let cenario, aluno, professor, coordenadora;
let arquivoMapa;
let tilesetCenario, tileset;
let imagensAluno, imagensProfessor, imagensCoordenadora;
let imagemMorte, imagemEscapou;
let musica;
let dialogo;
let congelar;
let tela;
let contador, escuridao;
let avisoColetar;
let somPasso;
let dialogoParalisia;
let caminho;
let mapaEscola;
let mostrarMapa;
let pocaDagua, estudo, prova, portao;
let telaMorte, telaEscapou;
let mundos = {};
let teclas = {};

let tamanho = 48;
let quadros = 4;
let interval = 50;

async function setup() {
  createCanvas(640, 480);
  // o jogo anda por frames, então trava em 60 para não correr mais rápido
  // em monitores de 120 ou 144 Hz
  frameRate(60);
  // desativa o blur da imagem.
  // sem isso, ampliar blocos de tilesets pequenos vai gerar
  // uma imagem feia.
  noSmooth();

  arquivoMapa = await loadJSON("mapa_completo.json");
  tilesetCenario = await loadImage("tileset.png");
  imagemMorte = await loadImage("assets/Voce_Morreu.png");
  imagemEscapou = await loadImage("assets/Voce_Escapou.png");
  mapaEscola = new MapaEscola(await loadImage("assets/Mapa_da_Escola.png"));

  imagensAluno = {
    cima: await loadImage("assets/sprite sheet Aluno/char_back.png"),
    baixo: await loadImage("assets/sprite sheet Aluno/char_front.png"),
    esquerda: await loadImage("assets/sprite sheet Aluno/char_left.png"),
    direita: await loadImage("assets/sprite sheet Aluno/char_right.png"),
  };
  imagensProfessor = {
    cima: await loadImage("assets/sprite sheet Professor/teach_bsck.png"),
    baixo: await loadImage("assets/sprite sheet Professor/teach_front.png"),
    esquerda: await loadImage("assets/sprite sheet Professor/teach_left.png"),
    direita: await loadImage("assets/sprite sheet Professor/teach_right.png"),
  };
  imagensCoordenadora = {
    cima: await loadImage("assets/sprite sheet Coordenadora/cord_back.png"),
    baixo: await loadImage("assets/sprite sheet Coordenadora/cord_front.png"),
    esquerda: await loadImage("assets/sprite sheet Coordenadora/cord_left.png"),
    direita: await loadImage("assets/sprite sheet Coordenadora/cord_right.png"),
  };

  tileset = new Tileset(arquivoMapa.larguraTile, tamanho, tilesetCenario);

  // taxa = frames entre cada passo (normal é 5), duração em milissegundos.
  // a poça multiplica a taxa de quem pisa nela (2 = metade da velocidade)
  pocaDagua = new PocaDagua(2, 5000);
  estudo = new Estudo(3, 5000);
  portao = new Portao();
  contador = new ContadorProvas(10, 10, 130, 30);
  escuridao = new Escuridao(width, height, 0.9);
  avisoColetar = new Aviso(width - 200, 10, 190, 30);
  telaMorte = new TelaFinal(imagemMorte);
  telaEscapou = new TelaFinal(imagemEscapou);

  // o navegador só deixa tocar áudio depois que o jogador aperta uma tecla
  musica = createAudio("assets/Trilha_Sonora.mp3");
  musica.hide();
  musica.volume(0.35);

  // barulho de passo do professor: fica mais alto quando ele está perto
  let audioPasso = createAudio("assets/Som_de_Passo.mp3");
  audioPasso.hide();
  somPasso = new SomPasso(audioPasso, 40);

  novoJogo();
}

function novoJogo() {
  // cada sala de aula vira um mundo, e a área de fora é o mundo "fora"
  let gerador = new GeradorMundos(arquivoMapa);
  mundos = gerador.gerar();

  // sorteia as provas que somem (12 de 22) e onde cada personagem nasce
  prova = new Prova(mundos, 12);
  prova.sortear();
  let spawn = new Spawn(mundos["fora"], Prova.TILE_CHAO);
  let blocos = spawn.sortear();
  caminho = new Caminho(mundos);

  let zoomAluno = tamanho / (imagensAluno.baixo.width / quadros);
  let zoomProfessor = tamanho / (imagensProfessor.baixo.width / quadros);
  let zoomCoordenadora = tamanho / (imagensCoordenadora.baixo.width / quadros);

  aluno = new Aluno(
    width / 2,
    height / 2,
    criarAnimacoes(imagensAluno, quadros, interval),
    zoomAluno,
    tamanho,
  );
  professor = new Professor(
    tamanho,
    criarAnimacoes(imagensProfessor, quadros, interval),
    zoomProfessor,
  );
  coordenadora = new Coordenadora(
    tamanho,
    criarAnimacoes(imagensCoordenadora, quadros, interval),
    zoomCoordenadora,
  );

  professor.setPosicao("fora", blocos.professor.linha, blocos.professor.coluna);
  coordenadora.setPosicao(
    "fora",
    blocos.coordenadora.linha,
    blocos.coordenadora.coluna,
  );

  cenario = new Cenario(
    arquivoMapa.altura,
    arquivoMapa.largura,
    tamanho,
    mundos["fora"],
    tileset,
    [professor, coordenadora],
  );
  dialogo = new Dialogo(10, height - 80, 10, width, height, "");
  congelar = false;
  dialogoParalisia = false;
  mostrarMapa = false;
  tela = "jogo";
}

function criarAnimacoes(imagens, quadros, interval) {
  let animacoes = {};
  let direcoes = [
    Personagem.CIMA,
    Personagem.BAIXO,
    Personagem.ESQUERDA,
    Personagem.DIREITA,
  ];

  for (let direcao of direcoes) {
    let imagem = imagens[direcao];
    let larguraQuadro = imagem.width / quadros;
    let frames = [];

    for (let i = 0; i < quadros; i++) {
      frames.push({ x: i * larguraQuadro, y: 0 });
    }

    let mapeamento = {
      frames: frames,
      frameWidth: larguraQuadro,
      frameHeight: imagem.height,
    };
    animacoes[direcao] = new Animacao(mapeamento, imagem, interval);
  }

  return animacoes;
}

function draw() {
  if (tela == "morte") {
    telaMorte.desenhar();
    return;
  }

  if (tela == "escapou") {
    telaEscapou.desenhar();
    return;
  }

  // com o mapa aberto o jogo fica parado
  if (mostrarMapa) {
    mapaEscola.desenhar();
    return;
  }

  // depois de pegar todas as provas a coordenadora fica mais rápida e persegue
  let rapido = prova.getColetadas() >= prova.getTotal();

  background(220);
  dialogo.atualizar();
  aluno.atualizar();
  atualizarDialogoParalisia();
  professor.atualizar(prova.getColetadas());
  coordenadora.atualizar(rapido);

  cenario.mostrar();
  aluno.desenhar();
  escuridao.desenhar();
  contador.desenhar(prova.getColetadas(), prova.getTotal());
  desenharAvisos();
  dialogo.desenhar();

  let taxa = aluno.getTaxa();

  if (frameCount % taxa == 0) {
    mover();
  }

  if (!congelar) {
    if (professor.podeMover()) {
      moverProfessor();
    }

    if (frameCount % coordenadora.getTaxa() == 0) {
      moverCoordenadora(rapido);
    }
  }

  verificarEncontros();
}

function desenharAvisos() {
  let tile = cenario.getTile(cenario.getLinha(), cenario.getColuna());

  if (!congelar && prova.ehProva(tile)) {
    avisoColetar.desenhar("Digite E para coletar");
  }

}

function getBlocoAluno() {
  return {
    mundo: cenario.getNomeMundo(),
    linha: cenario.getLinha(),
    coluna: cenario.getColuna(),
  };
}

function moverProfessor() {
  let andou = professor.mover(
    caminho,
    getBlocoAluno(),
    getBloco(coordenadora),
  );
  verificarBlocoInimigo(professor);

  if (andou) tocarSomPasso();
}

function tocarSomPasso() {
  let bloco = getBlocoAluno();

  if (professor.mundo != bloco.mundo) {
    somPasso.tocarAbafado();
    return;
  }

  let distancia =
    Math.abs(professor.linha - bloco.linha) +
    Math.abs(professor.coluna - bloco.coluna);

  somPasso.tocar(distancia);
}

function moverCoordenadora(rapido) {
  coordenadora.mover(caminho, getBlocoAluno(), rapido, getBloco(professor));
  verificarBlocoInimigo(coordenadora);
}

function getBloco(personagem) {
  return {
    mundo: personagem.mundo,
    linha: personagem.linha,
    coluna: personagem.coluna,
  };
}

// o professor e a coordenadora só sentem as poças
// (não pegam provas nem cérebros)
function verificarBlocoInimigo(inimigo) {
  let tile = mundos[inimigo.mundo].cenario[inimigo.linha][inimigo.coluna];

  if (pocaDagua.ehPoca(tile)) {
    pocaDagua.aplicar(inimigo);
  }
}

function mover() {
  if (congelar || aluno.estaParalisado()) return;

  let linha = cenario.getLinha();
  let coluna = cenario.getColuna();

  if (keyIsDown(UP_ARROW) || teclas["KeyW"]) {
    aluno.cima();
    cenario.cima();
  } else if (keyIsDown(DOWN_ARROW) || teclas["KeyS"]) {
    aluno.baixo();
    cenario.baixo();
  } else if (keyIsDown(LEFT_ARROW) || teclas["KeyA"]) {
    aluno.esquerda();
    cenario.esquerda();
  } else if (keyIsDown(RIGHT_ARROW) || teclas["KeyD"]) {
    aluno.direita();
    cenario.direita();
  }

  // só confere o bloco quando o aluno realmente andou
  if (cenario.getLinha() != linha || cenario.getColuna() != coluna) {
    verificarBloco();
  }
}

function verificarBloco() {
  let linha = cenario.getLinha();
  let coluna = cenario.getColuna();
  let tile = cenario.getTile(linha, coluna);

  if (pocaDagua.ehPoca(tile)) {
    pocaDagua.aplicar(aluno);
  } else if (estudo.ehEstudo(tile)) {
    estudo.aplicar(aluno, cenario, linha, coluna);
  }
}

function coletarProva() {
  let linha = cenario.getLinha();
  let coluna = cenario.getColuna();

  if (prova.ehProva(cenario.getTile(linha, coluna))) {
    prova.coletar(cenario, linha, coluna);
  }
}

function verificarEncontros() {
  let bloco = getBlocoAluno();
  aluno.setBloco(bloco.linha, bloco.coluna);

  // só conta quando as hitboxes se sobrepõem, no mesmo mundo
  if (
    professor.mundo == bloco.mundo &&
    aluno.getHitbox().encostou(professor.getHitbox())
  ) {
    tela = "morte";
    return;
  }

  // a coordenadora paralisa o aluno por 5 segundos e vai embora
  if (
    coordenadora.podeParalisar() &&
    coordenadora.mundo == bloco.mundo &&
    aluno.getHitbox().encostou(coordenadora.getHitbox())
  ) {
    aluno.paralisar(5000);
    coordenadora.irEmbora(caminho, bloco);

    // o diálogo some sozinho quando a paralisia acaba
    dialogo.setTexto(["Não pode correr no corredor!"]);
    dialogo.setExibirAviso(false);
    dialogo.exibir();
    dialogoParalisia = true;
  }
}

function atualizarDialogoParalisia() {
  if (dialogoParalisia && !aluno.estaParalisado()) {
    dialogo.ocultar();
    dialogo.setExibirAviso(true);
    dialogoParalisia = false;
  }
}

function processarEvento(e) {
  if (e.direcao != -1 && aluno.getDirecao() != e.direcao) return;

  if (e.dialogo != null && e.dialogo.length > 0) {
    dialogo.setTexto(e.dialogo);
    dialogo.executarAcao(
      () => (congelar = true),
      () => (congelar = false),
    );
  }

  if (e.destino != null && e.destino.mundo) {
    cenario.setMundo(mundos[e.destino.mundo], e.destino.local);
    verificarBloco();
  }

  if (e.portao) {
    entrarPortao();
  }
}

function entrarPortao() {
  let coletadas = prova.getColetadas();
  let total = prova.getTotal();

  if (portao.podeEntrar(coletadas, total)) {
    tela = "escapou";
  } else {
    dialogo.setExibirAviso(true);
    dialogo.setTexto(portao.getMensagem(coletadas, total));
    dialogo.executarAcao(
      () => (congelar = true),
      () => (congelar = false),
    );
  }
}

function keyReleased(event) {
  teclas[event.code] = false;
}

function keyPressed(event) {
  teclas[event.code] = true;
  // a trilha sonora começa na primeira tecla e fica em loop
  if (musica.elt.paused) {
    musica.loop();
  }

  // F liga e desliga a tela cheia do navegador
  if (key == "f" || key == "F") {
    fullscreen(!fullscreen());
  }

  if (tela == "morte") {
    if (key == "r" || key == "R") {
      novoJogo();
    }
    return;
  }

  if (tela == "escapou") return;

  // TAB abre e fecha o mapa da escola
  if (key == "Tab") {
    mostrarMapa = !mostrarMapa;
    return false;
  }

  if (mostrarMapa || aluno.estaParalisado()) return;

  if (key == "e" || key == "E") {
    if (!congelar) coletarProva();
  }

  if (keyCode == 32) {
    let eventoId = cenario.getAcao(cenario.getLinha(), cenario.getColuna());

    if (eventoId > 0) {
      processarEvento(cenario.getEventos()[eventoId]);
    } else {
      for (let evento of cenario.getEventos()) {
        let blocoFrenteEvento = evento.blocoFrente;
        let blocoFrenteCenario = cenario.getBlocoAFrente();
        if (
          blocoFrenteEvento != null &&
          blocoFrenteEvento.linha == blocoFrenteCenario.linha &&
          blocoFrenteEvento.coluna == blocoFrenteCenario.coluna
        ) {
          processarEvento(evento);
          break;
        }
      }
    }
  }
}
