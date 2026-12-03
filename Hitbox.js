class Hitbox {
  constructor(tam, lado) {
    this.tam = tam;
    this.lado = lado;
    this.x = 0;
    this.y = 0;
  }

  // o retângulo fica no centro do bloco, bem menor que ele
  setPosicao(linha, coluna) {
    let margem = (this.tam - this.lado) / 2;

    this.x = coluna * this.tam + margem;
    this.y = linha * this.tam + margem;
  }

  // só encostou se os dois retângulos realmente se sobrepõem
  encostou(outra) {
    return (
      this.x < outra.x + outra.lado &&
      this.x + this.lado > outra.x &&
      this.y < outra.y + outra.lado &&
      this.y + this.lado > outra.y
    );
  }
}
