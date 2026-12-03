class Animacao {
  constructor(mapeamento, sprites, interval) {
    this.mapeamento = mapeamento;
    this.sprites = sprites;
    this.interval = interval;

    this.frameAtual = 0;
    this.ultimoTempo = 0;
  }

  avancarFrame() {
    let atual = millis();

    if (atual - this.ultimoTempo > this.interval) {
      this.frameAtual = (this.frameAtual + 1) % this.mapeamento.frames.length;
      this.ultimoTempo = atual;
    }
  }

  desenhar(x, y, zoom = 1) {
    let largura = zoom * this.mapeamento.frameWidth;
    let altura = zoom * this.mapeamento.frameHeight;

    image(
      this.sprites,
      x,
      y,
      largura,
      altura,
      this.mapeamento.frames[this.frameAtual].x,
      this.mapeamento.frames[this.frameAtual].y,
      this.mapeamento.frameWidth,
      this.mapeamento.frameHeight,
    );
  }
}
