class Tileset {
  constructor(tamanhoBloco, tamanhoDest, imagem) {
    this.tamanhoBloco = tamanhoBloco;
    this.tamanhoDest = tamanhoDest;
    this.imagem = imagem;
    this.linhas = imagem.height / tamanhoBloco;
    this.colunas = imagem.width / tamanhoBloco;
  }

  desenharBloco(indiceTileset, dx, dy) {
    let bloco = this.getBloco(indiceTileset);
    let sx = bloco.coluna * this.tamanhoBloco;
    let sy = bloco.linha * this.tamanhoBloco;

    image(
      this.imagem,
      dx,
      dy,
      this.tamanhoDest,
      this.tamanhoDest,
      sx,
      sy,
      this.tamanhoBloco,
      this.tamanhoBloco,
    );
  }

  getBloco(indice) {
    let linha = Math.floor(indice / this.colunas);
    let coluna = indice % this.colunas;

    return { coluna, linha };
  }
}
