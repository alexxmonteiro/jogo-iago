class Prova {
  static TILE = 107;
  static TILE_CHAO = 98;

  constructor(mundos, quantidadeSumir) {
    this.mundos = mundos;
    this.quantidadeSumir = quantidadeSumir;
    this.coletadas = 0;
    this.total = 0;
  }

  getProvasDoMapa() {
    let provas = [];

    for (let nome of Object.keys(this.mundos)) {
      let cenario = this.mundos[nome].cenario;

      for (let lin = 0; lin < cenario.length; lin++) {
        for (let col = 0; col < cenario[0].length; col++) {
          if (cenario[lin][col] == Prova.TILE) {
            provas.push({ mundo: nome, linha: lin, coluna: col });
          }
        }
      }
    }

    return provas;
  }

  sortear() {
    let provas = this.getProvasDoMapa();

    for (let i = 0; i < this.quantidadeSumir; i++) {
      let indice = Math.floor(random(provas.length));
      let p = provas[indice];

      this.mundos[p.mundo].cenario[p.linha][p.coluna] = Prova.TILE_CHAO;
      provas.splice(indice, 1);
    }

    this.coletadas = 0;
    this.total = provas.length;
  }

  ehProva(tile) {
    return tile == Prova.TILE;
  }

  coletar(cenario, linha, coluna) {
    cenario.setTile(linha, coluna, Prova.TILE_CHAO);
    this.coletadas++;
  }

  getColetadas() {
    return this.coletadas;
  }

  getTotal() {
    return this.total;
  }
}
