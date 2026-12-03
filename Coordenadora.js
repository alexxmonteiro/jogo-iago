class Coordenadora {
  // lado da hitbox em pixels (o bloco tem 48)
  static HITBOX = 24;
  static TAXA_NORMAL = 8;
  static TAXA_RAPIDA = 6;
  static TEMPO_FUGA = 10000;

  constructor(tam, animacoes, zoom) {
    this.tam = tam;
    this.mundo = "fora";
    this.linha = 0;
    this.coluna = 0;
    this.personagem = new Personagem(0, 0, animacoes, zoom);
    this.hitbox = new Hitbox(tam, Coordenadora.HITBOX);

    this.taxaNormal = Coordenadora.TAXA_NORMAL;
    this.taxa = this.taxaNormal;
    this.fimEfeito = 0;

    // destino da ronda (ou da fuga) e quando ela pode paralisar de novo
    this.destino = null;
    this.fimFuga = 0;
  }

  setPosicao(mundo, linha, coluna) {
    this.mundo = mundo;
    this.linha = linha;
    this.coluna = coluna;
    this.personagem.setPosicao(coluna * this.tam, linha * this.tam);
    this.hitbox.setPosicao(linha, coluna);
  }

  getHitbox() {
    return this.hitbox;
  }

  getTaxa() {
    return this.taxa;
  }

  aplicarEfeito(taxa, duracao) {
    this.taxa = taxa;
    this.fimEfeito = millis() + duracao;
  }

  atualizar(rapido) {
    this.taxaNormal = Coordenadora.TAXA_NORMAL;

    if (rapido) this.taxaNormal = Coordenadora.TAXA_RAPIDA;

    if (this.taxa != this.taxaNormal && millis() > this.fimEfeito) {
      this.taxa = this.taxaNormal;
    }
  }

  podeParalisar() {
    return millis() > this.fimFuga;
  }

  // depois de paralisar o aluno ela vai para um corredor bem longe dele
  irEmbora(caminho, alvo) {
    this.fimFuga = millis() + Coordenadora.TEMPO_FUGA;
    this.destino = caminho.sortearCorredor(alvo.linha, alvo.coluna, 20);
  }

  chegou(destino) {
    return (
      this.mundo == destino.mundo &&
      this.linha == destino.linha &&
      this.coluna == destino.coluna
    );
  }

  // rápido = o aluno já pegou todas as provas, então ela passa a perseguir
  mover(caminho, alvo, rapido, bloqueado) {
    let destino = alvo;

    if (!rapido || !this.podeParalisar()) {
      if (this.destino == null || this.chegou(this.destino)) {
        this.destino = caminho.sortearCorredor(this.linha, this.coluna, 10);
      }
      destino = this.destino;
    }

    let proximo = caminho.proximoPasso(
      { mundo: this.mundo, linha: this.linha, coluna: this.coluna },
      destino,
      bloqueado,
    );

    if (proximo == null) {
      this.destino = null;
      return;
    }

    if (proximo.mundo == this.mundo) {
      if (proximo.linha < this.linha) this.personagem.cima();
      else if (proximo.linha > this.linha) this.personagem.baixo();
      else if (proximo.coluna < this.coluna) this.personagem.esquerda();
      else if (proximo.coluna > this.coluna) this.personagem.direita();
    }

    this.setPosicao(proximo.mundo, proximo.linha, proximo.coluna);
  }

  desenhar() {
    this.personagem.desenhar();
  }
}
