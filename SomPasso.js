class SomPasso {
  constructor(som, alcance) {
    this.som = som;
    // distância (em blocos) a partir da qual o som não é mais ouvido
    this.alcance = alcance;
  }

  // quanto mais perto, mais alto
  tocar(distancia) {
    this.tocarComVolume(1 - distancia / this.alcance);
  }

  // para quando o professor está em outro lugar (parede no meio)
  tocarAbafado() {
    this.tocarComVolume(0.3);
  }

  tocarComVolume(volume) {
    // não toca se estiver mudo ou se o arquivo ainda não carregou
    if (volume <= 0 || this.som.elt.readyState < 2) return;

    this.som.volume(Math.min(1, volume));
    // volta o som para o começo sem parar, para o passo tocar de novo
    this.som.elt.currentTime = 0;
    this.som.play();
  }
}
