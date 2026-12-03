class TelaFinal {
  constructor(fonte, titulo, corTitulo, subtitulo) {
    this.fonte = fonte;
    this.titulo = titulo;
    this.corTitulo = corTitulo;
    this.subtitulo = subtitulo;
  }

  desenhar() {
    background(0);
    textAlign(CENTER, CENTER);

    fill(this.corTitulo);
    textFont(this.fonte);
    textSize(44);
    text(this.titulo, width / 2, height / 2 - 30);

    fill("white");
    textFont("Arial");
    textSize(20);
    text(this.subtitulo, width / 2, height / 2 + 50);
  }
}
