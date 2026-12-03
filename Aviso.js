class Aviso {
  constructor(x, y, largura, altura) {
    this.x = x;
    this.y = y;
    this.largura = largura;
    this.altura = altura;
    this.cor = "#e1dede";
  }

  desenhar(texto) {
    push();
    fill(this.cor);
    rect(this.x, this.y, this.largura, this.altura);

    fill("black");
    textAlign(CENTER, CENTER);
    textFont("Arial");
    textSize(14);
    text(texto, this.x + this.largura / 2, this.y + this.altura / 2);
    pop();
  }
}
