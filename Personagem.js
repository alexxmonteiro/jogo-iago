class Personagem {
  static CIMA = "cima";
  static BAIXO = "baixo";
  static DIREITA = "direita";
  static ESQUERDA = "esquerda";

  constructor(x, y, animacoes, zoom = 1) {
    this.x = x;
    this.y = y;
    this.animacoes = animacoes;
    this.zoom = zoom;
    this.direcao = Personagem.BAIXO;
  }

  cima() {
    this.setDirecao(Personagem.CIMA);
  }

  baixo() {
    this.setDirecao(Personagem.BAIXO);
  }

  direita() {
    this.setDirecao(Personagem.DIREITA);
  }

  esquerda() {
    this.setDirecao(Personagem.ESQUERDA);
  }

  setDirecao(dir) {
    this.direcao = dir;
    this.atualizar();
  }

  getDirecao() {
    return this.direcao;
  }

  setPosicao(x, y) {
    this.x = x;
    this.y = y;
  }

  atualizar() {
    this.animacoes[this.direcao].avancarFrame();
  }

  desenhar() {
    this.animacoes[this.direcao].desenhar(this.x, this.y, this.zoom);
  }
}
