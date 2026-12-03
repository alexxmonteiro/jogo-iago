class Escuridao {
  constructor(largura, altura, intensidade) {
    this.largura = largura;
    this.altura = altura;
    this.intensidade = intensidade;
  }

  // escurece os cantos da tela e deixa o centro claro
  desenhar() {
    let cx = this.largura / 2;
    let cy = this.altura / 2;
    let raio = dist(0, 0, cx, cy);

    push();
    let gradiente = drawingContext.createRadialGradient(
      cx,
      cy,
      raio * 0.25,
      cx,
      cy,
      raio,
    );
    gradiente.addColorStop(0, "rgba(0, 0, 0, 0)");
    gradiente.addColorStop(1, `rgba(0, 0, 0, ${this.intensidade})`);

    drawingContext.fillStyle = gradiente;
    drawingContext.fillRect(0, 0, this.largura, this.altura);
    pop();
  }
}
