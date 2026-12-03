class Aluno {
  // lado da hitbox em pixels (o bloco tem 48)
  static HITBOX = 24;

  constructor(x, y, animacoes, zoom, tam) {
    this.personagem = new Personagem(x, y, animacoes, zoom);
    this.hitbox = new Hitbox(tam, Aluno.HITBOX);

    // taxa = quantos frames o jogo espera entre um passo e outro
    // (quanto maior a taxa, mais lento o aluno anda)
    this.taxaNormal = 5;
    this.taxa = this.taxaNormal;
    this.fimEfeito = 0;
    this.fimParalisia = 0;
  }

  cima() {
    this.personagem.cima();
  }

  baixo() {
    this.personagem.baixo();
  }

  direita() {
    this.personagem.direita();
  }

  esquerda() {
    this.personagem.esquerda();
  }

  getDirecao() {
    return this.personagem.getDirecao();
  }

  getHitbox() {
    return this.hitbox;
  }

  // o aluno fica parado na tela, então o cenário informa em que bloco ele está
  setBloco(linha, coluna) {
    this.hitbox.setPosicao(linha, coluna);
  }

  getTaxa() {
    return this.taxa;
  }

  aplicarEfeito(taxa, duracao) {
    this.taxa = taxa;
    this.fimEfeito = millis() + duracao;
  }

  paralisar(duracao) {
    this.fimParalisia = millis() + duracao;
  }

  estaParalisado() {
    return millis() < this.fimParalisia;
  }

  atualizar() {
    if (this.taxa != this.taxaNormal && millis() > this.fimEfeito) {
      this.taxa = this.taxaNormal;
    }
  }

  desenhar() {
    this.personagem.desenhar();
  }
}
