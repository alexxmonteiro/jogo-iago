class Cenario {
  constructor(linhas, colunas, tam, mundo, tileset, personagens) {
    this.linhas = linhas;
    this.colunas = colunas;
    this.tam = tam;
    this.posx = width / 2;
    this.posy = height / 2;
    this.xInicial = this.posx;
    this.yInicial = this.posy;
    this.mundo = mundo;
    this.tileset = tileset;
    this.personagens = personagens;

    this.setMundo(mundo, mundo.inicio);
  }

  setMundo(mundo, destino) {
    this.mundo = mundo;
    this.posx = this.xInicial;
    this.posy = this.yInicial;

    this.irPara(destino);
  }

  getNomeMundo() {
    return this.mundo.nome;
  }

  irPara(bloco) {
    let x = bloco.coluna * this.tam;
    let y = bloco.linha * this.tam;

    this.posx -= x;
    this.posy -= y;
  }

  getColuna() {
    return (this.xInicial - this.posx) / this.tam;
  }

  getLinha() {
    return (this.yInicial - this.posy) / this.tam;
  }

  getTile(linha, coluna) {
    return this.mundo.cenario[linha][coluna];
  }

  setTile(linha, coluna, tile) {
    this.mundo.cenario[linha][coluna] = tile;
  }

  getAcao(linha, coluna) {
    return this.mundo.acoes[linha][coluna];
  }

  getBlocoAFrente() {
    let linha = this.getLinha();
    let coluna = this.getColuna();

    if (aluno.getDirecao() == Personagem.CIMA) {
      return { coluna, linha: linha - 1 };
    } else if (aluno.getDirecao() == Personagem.BAIXO) {
      return { coluna, linha: linha + 1 };
    } else if (aluno.getDirecao() == Personagem.DIREITA) {
      return { coluna: coluna + 1, linha };
    } else if (aluno.getDirecao() == Personagem.ESQUERDA) {
      return { coluna: coluna - 1, linha };
    } else {
      return { coluna: -1, linha: -1 };
    }
  }

  mostrar() {
    const qtdLinhas = this.mundo.cenario.length;
    const qtdColunas = this.mundo.cenario[0].length;
    const tam = this.tam;

    // o mapa é grande, então só desenha os blocos que aparecem na tela
    const linhaInicial = Math.max(0, Math.floor(-this.posy / tam));
    const linhaFinal = Math.min(
      qtdLinhas - 1,
      Math.floor((height - this.posy) / tam),
    );
    const colunaInicial = Math.max(0, Math.floor(-this.posx / tam));
    const colunaFinal = Math.min(
      qtdColunas - 1,
      Math.floor((width - this.posx) / tam),
    );

    push();
    translate(this.posx, this.posy);

    for (let lin = linhaInicial; lin <= linhaFinal; lin++) {
      for (let col = colunaInicial; col <= colunaFinal; col++) {
        const valor = this.mundo.cenario[lin][col];

        this.tileset.desenharBloco(valor, col * tam, lin * tam);
      }
    }

    for (let o of this.getObjetos()) {
      o.desenhar();
    }
    pop();
  }

  mover(x, y) {
    const coluna = (this.xInicial - x) / this.tam;
    const linha = (this.yInicial - y) / this.tam;

    const qtdLinhas = this.mundo.cenario.length;
    const qtdColunas = this.mundo.cenario[0].length;

    if (
      linha >= 0 &&
      coluna >= 0 &&
      linha < qtdLinhas &&
      coluna < qtdColunas &&
      this.mundo.colisoes[linha][coluna] == 0
    ) {
      this.posx = x;
      this.posy = y;
    }
  }

  // personagens que estão no mundo mostrado agora
  getObjetos() {
    let objetos = [];

    for (let p of this.personagens) {
      if (p.mundo == this.mundo.nome) objetos.push(p);
    }

    return objetos;
  }

  getEventos() {
    return this.mundo.eventos;
  }

  esquerda() {
    this.mover(this.posx + this.tam, this.posy);
  }

  direita() {
    this.mover(this.posx - this.tam, this.posy);
  }

  cima() {
    this.mover(this.posx, this.posy + this.tam);
  }

  baixo() {
    this.mover(this.posx, this.posy - this.tam);
  }
}
