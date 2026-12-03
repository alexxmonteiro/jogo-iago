class ContadorProvas {
  constructor(x, y, largura, altura) {
    this.x = x;
    this.y = y;
    this.largura = largura;
    this.altura = altura;
    this.cor = "#e1dede";
    this.margem = 10;
  }

  desenhar(coletadas, total) {
    push();
    fill(this.cor);
    rect(this.x, this.y, this.largura, this.altura);

    fill("black");
    textAlign(LEFT, CENTER);
    text(
      `Provas: ${coletadas}/${total}`,
      this.x + this.margem,
      this.y + this.altura / 2,
    );
    pop();
  }
}
