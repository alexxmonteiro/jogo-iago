class Caminho {
  constructor(mundos) {
    this.mundos = mundos;
    this.nomes = Object.keys(mundos);
    this.base = {};
    this.total = 0;

    // cada bloco de cada mundo ganha um número (id) para a busca ficar rápida
    for (let nome of this.nomes) {
      let cenario = mundos[nome].cenario;

      this.base[nome] = this.total;
      this.total += cenario.length * cenario[0].length;
    }

    this.idMundo = [];
    this.idLinha = [];
    this.idColuna = [];

    for (let nome of this.nomes) {
      let cenario = mundos[nome].cenario;

      for (let lin = 0; lin < cenario.length; lin++) {
        for (let col = 0; col < cenario[0].length; col++) {
          this.idMundo.push(nome);
          this.idLinha.push(lin);
          this.idColuna.push(col);
        }
      }
    }

    this.portas = {};
    this.corredores = [];
    this.carregarPortas();
    this.carregarCorredores();
  }

  getId(nome, linha, coluna) {
    let colunas = this.mundos[nome].cenario[0].length;

    return this.base[nome] + linha * colunas + coluna;
  }

  getBloco(id) {
    return {
      mundo: this.idMundo[id],
      linha: this.idLinha[id],
      coluna: this.idColuna[id],
    };
  }

  ehCaminhavel(nome, linha, coluna) {
    let mundo = this.mundos[nome];

    return (
      linha >= 0 &&
      coluna >= 0 &&
      linha < mundo.cenario.length &&
      coluna < mundo.cenario[0].length &&
      mundo.colisoes[linha][coluna] == 0
    );
  }

  // o bloco na frente de uma porta leva direto para o bloco de chegada
  carregarPortas() {
    let direcoes = [
      { linha: -1, coluna: 0 },
      { linha: 1, coluna: 0 },
      { linha: 0, coluna: -1 },
      { linha: 0, coluna: 1 },
    ];

    for (let nome of this.nomes) {
      for (let e of this.mundos[nome].eventos) {
        if (e.destino == null || e.blocoFrente == null) continue;

        let destino = this.getId(
          e.destino.mundo,
          e.destino.local.linha,
          e.destino.local.coluna,
        );

        for (let d of direcoes) {
          let linha = e.blocoFrente.linha + d.linha;
          let coluna = e.blocoFrente.coluna + d.coluna;

          if (this.ehCaminhavel(nome, linha, coluna)) {
            this.portas[this.getId(nome, linha, coluna)] = destino;
          }
        }
      }
    }
  }

  // corredores = todos os blocos livres da área de fora
  carregarCorredores() {
    let mundo = this.mundos["fora"];

    for (let lin = 0; lin < mundo.cenario.length; lin++) {
      for (let col = 0; col < mundo.cenario[0].length; col++) {
        if (mundo.colisoes[lin][col] == 0) {
          this.corredores.push({ mundo: "fora", linha: lin, coluna: col });
        }
      }
    }
  }

  // só cima, baixo, esquerda e direita (sem diagonal) e as portas
  getVizinhos(id) {
    let nome = this.idMundo[id];
    let linha = this.idLinha[id];
    let coluna = this.idColuna[id];
    let colunas = this.mundos[nome].cenario[0].length;
    let vizinhos = [];

    if (this.ehCaminhavel(nome, linha - 1, coluna)) vizinhos.push(id - colunas);
    if (this.ehCaminhavel(nome, linha + 1, coluna)) vizinhos.push(id + colunas);
    if (this.ehCaminhavel(nome, linha, coluna - 1)) vizinhos.push(id - 1);
    if (this.ehCaminhavel(nome, linha, coluna + 1)) vizinhos.push(id + 1);

    if (this.portas[id] != undefined) vizinhos.push(this.portas[id]);

    return vizinhos;
  }

  // busca em largura: devolve o primeiro passo do menor caminho
  proximoPasso(origem, destino, bloqueado) {
    let inicio = this.getId(origem.mundo, origem.linha, origem.coluna);
    let fim = this.getId(destino.mundo, destino.linha, destino.coluna);
    let idBloqueado = -1;

    if (bloqueado != null) {
      idBloqueado = this.getId(
        bloqueado.mundo,
        bloqueado.linha,
        bloqueado.coluna,
      );
    }

    if (inicio == fim) return null;

    let pai = new Array(this.total).fill(-1);
    let fila = [inicio];
    let posicao = 0;
    pai[inicio] = inicio;

    while (posicao < fila.length && pai[fim] == -1) {
      let atual = fila[posicao];
      posicao++;

      for (let v of this.getVizinhos(atual)) {
        if (pai[v] == -1 && v != idBloqueado) {
          pai[v] = atual;
          fila.push(v);
        }
      }
    }

    if (pai[fim] == -1) return null;

    let passo = fim;
    while (pai[passo] != inicio) {
      passo = pai[passo];
    }

    return this.getBloco(passo);
  }

  // sorteia um corredor que fique a pelo menos "minimo" blocos do bloco dado
  sortearCorredor(linha, coluna, minimo) {
    let longe = [];

    for (let c of this.corredores) {
      let distancia = Math.abs(c.linha - linha) + Math.abs(c.coluna - coluna);

      if (distancia >= minimo) longe.push(c);
    }

    if (longe.length == 0) longe = this.corredores;

    return longe[Math.floor(random(longe.length))];
  }
}
