class Portao {
  static TILE = 84;

  podeEntrar(coletadas, total) {
    return coletadas >= total;
  }

  getMensagem(coletadas, total) {
    return [
      `O portão está trancado. Colete todas as provas (${coletadas}/${total}).`,
    ];
  }
}
