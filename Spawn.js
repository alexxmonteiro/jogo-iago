class Spawn {
  constructor(mundo, tileChao) {
    this.mundo = mundo;
    this.tileChao = tileChao;
  }

  getBlocosLivres() {
    let livres = [];

    for (let lin = 0; lin < this.mundo.cenario.length; lin++) {
      for (let col = 0; col < this.mundo.cenario[0].length; col++) {
        if (
          this.mundo.cenario[lin][col] == this.tileChao &&
          this.mundo.colisoes[lin][col] == 0
        ) {
          livres.push({ linha: lin, coluna: col });
        }
      }
    }

    return livres;
  }

  sortearBloco(livres) {
    let indice = Math.floor(random(livres.length));

    // remove o bloco da lista para ninguém nascer no mesmo lugar
    return livres.splice(indice, 1)[0];
  }

  // blocos que ficam a pelo menos "minimo" blocos de distância do bloco dado
  getBlocosLonge(livres, bloco, minimo) {
    let longe = [];

    for (let b of livres) {
      let distancia =
        Math.abs(b.linha - bloco.linha) + Math.abs(b.coluna - bloco.coluna);

      if (distancia >= minimo) longe.push(b);
    }

    return longe;
  }

  sortear() {
    let livres = this.getBlocosLivres();

    let blocoAluno = this.sortearBloco(livres);

    // o aluno não pode nascer encostado em ninguém
    let longe = this.getBlocosLonge(livres, blocoAluno, 5);
    let blocoProfessor = this.sortearBloco(longe);
    longe = this.getBlocosLonge(longe, blocoProfessor, 3);
    let blocoCoordenadora = this.sortearBloco(longe);

    this.mundo.inicio = blocoAluno;

    return { professor: blocoProfessor, coordenadora: blocoCoordenadora };
  }
}
