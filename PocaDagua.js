class PocaDagua {
  static TILE_ESQUERDA = 99;
  static TILE_DIREITA = 100;

  constructor(fator, duracao) {
    this.fator = fator;
    this.duracao = duracao;
  }

  ehPoca(tile) {
    return tile == PocaDagua.TILE_ESQUERDA || tile == PocaDagua.TILE_DIREITA;
  }

  aplicar(aluno) {
    aluno.aplicarEfeito(aluno.taxaNormal * this.fator, this.duracao);
  }
}
