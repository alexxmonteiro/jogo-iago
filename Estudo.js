class Estudo {
  static TILE = 101;
  static TILE_CHAO = 98;

  constructor(taxa, duracao) {
    this.taxa = taxa;
    this.duracao = duracao;
  }

  ehEstudo(tile) {
    return tile == Estudo.TILE;
  }

  aplicar(aluno, cenario, linha, coluna) {
    aluno.aplicarEfeito(this.taxa, this.duracao);

    // o cérebro some depois de pego
    cenario.setTile(linha, coluna, Estudo.TILE_CHAO);
  }
}
