class MapaEscola {
  constructor(imagem) {
    this.imagem = imagem;
  }

  // o mapa ocupa a tela toda, sem esticar a imagem
  desenhar() {
    background(0);

    let escala = Math.min(
      width / this.imagem.width,
      height / this.imagem.height,
    );
    let largura = this.imagem.width * escala;
    let altura = this.imagem.height * escala;
    let x = (width - largura) / 2;
    let y = (height - altura) / 2;

    image(this.imagem, x, y, largura, altura);
  }
}
