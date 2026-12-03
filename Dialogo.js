class Dialogo {
  static SUP_ESQ = 0;
  static INF_DIR = 4;

  constructor(x, y, vy, larguraTela, alturaTela, texto) {
    this.x = x;
    this.y = alturaTela;

    this.vy = vy;
    this.vyInicial = vy;
    this.larguraTela = larguraTela;
    this.alturaTela = alturaTela;
    this.texto = texto;
    this.cor = "#e1dede";

    this.margemX = 10;
    this.margemY = 10;

    this.yAlvo = y - this.margemY;

    this.indiceTexto = 0;
    this.oculta = true;
    this.exibirAviso = true;
  }

  executarAcao(callbackInicio, callbackFim) {
    if (this.oculta) {
      callbackInicio();
      this.exibir();
    } else if (!this.oculta && this.indiceTexto < this.texto.length - 1) {
      this.indiceTexto++;
    } else {
      this.ocultar();
      callbackFim();
    }
  }

  setCor(cor) {
    this.cor = cor;
  }

  setTexto(texto) {
    this.texto = texto;
  }

  setExibirAviso(exibirAviso) {
    this.exibirAviso = exibirAviso;
  }

  isOculta() {
    return this.oculta;
  }

  ocultar() {
    this.vy = this.vyInicial;
    this.indiceTexto = 0;
    this.oculta = true;
  }

  exibir() {
    this.vy = -this.vyInicial;
  }

  atualizar() {
    this.y += this.vy;

    if (this.y < this.yAlvo) {
      this.y = this.yAlvo;
      this.oculta = false;
    }

    if (this.y > this.alturaTela) {
      this.y = this.alturaTela;
    }
  }

  desenhar() {
    fill(this.cor);

    if (this.y < this.alturaTela) {
      rect(
        this.x,
        this.y,
        this.larguraTela - 2 * this.margemX,
        this.alturaTela - this.yAlvo - this.margemY,
      );
    }

    if (!this.oculta) {
      fill("black");
      textSize(20);

      let textoAtual = this.texto[this.indiceTexto];
      this.desenharTexto(
        textoAtual,
        Dialogo.SUP_ESQ,
        this.x + this.margemX,
        this.y + this.margemY,
      );

      if (this.exibirAviso) {
        textSize(12);
        let xMsg = this.larguraTela - 2 * this.margemX;
        let yMsg = this.alturaTela - 2 * this.margemY;
        this.desenharTexto(
          "Pressione ESPAÇO para sair",
          Dialogo.INF_DIR,
          xMsg,
          yMsg,
        );
      }
    }
  }

  desenharTexto(texto, baseline, x, y) {
    if (baseline == Dialogo.SUP_ESQ) {
      textAlign(LEFT, TOP);
    } else if (baseline == Dialogo.INF_DIR) {
      textAlign(RIGHT, BOTTOM);
    }
    text(texto, x, y);
  }
}
