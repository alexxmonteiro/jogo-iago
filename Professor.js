class Professor {
  // lado da hitbox em pixels (o bloco tem 48)
  static HITBOX = 24;

  // tempo de recarga (em milissegundos) entre um passo e outro
  static TEMPO_BASE = 300;
  // quanto o tempo diminui a cada prova coletada (em milissegundos)
  static REDUCAO_POR_PROVA = 5;

  constructor(tam, animacoes, zoom) {
    this.tam = tam;
    this.mundo = "fora";
    this.linha = 0;
    this.coluna = 0;
    this.personagem = new Personagem(0, 0, animacoes, zoom);
    this.hitbox = new Hitbox(tam, Professor.HITBOX);

    // taxa = quantos milissegundos o professor espera entre um passo e outro
    // (quanto maior a taxa, mais lento ele anda)
    this.taxaNormal = Professor.TEMPO_BASE;
    this.taxa = this.taxaNormal;
    this.fimEfeito = 0;

    // o primeiro passo também espera a recarga
    this.proximoPasso = millis() + this.taxa;
  }

  setPosicao(mundo, linha, coluna) {
    this.mundo = mundo;
    this.linha = linha;
    this.coluna = coluna;
    this.personagem.setPosicao(coluna * this.tam, linha * this.tam);
    this.hitbox.setPosicao(linha, coluna);
  }

  getHitbox() {
    return this.hitbox;
  }

  getTaxa() {
    return this.taxa;
  }

  // já passou o tempo de recarga desde o último passo?
  podeMover() {
    return millis() >= this.proximoPasso;
  }

  aplicarEfeito(taxa, duracao) {
    this.taxa = taxa;
    this.fimEfeito = millis() + duracao;
  }

  // cada prova coletada diminui a recarga do professor
  atualizar(provasColetadas) {
    this.taxaNormal = Math.max(
      0,
      Professor.TEMPO_BASE - provasColetadas * Professor.REDUCAO_POR_PROVA,
    );

    if (this.taxa != this.taxaNormal && millis() > this.fimEfeito) {
      this.taxa = this.taxaNormal;
    }
  }

  // persegue o aluno pelo menor caminho, entrando nas salas se precisar
  mover(caminho, alvo, bloqueado) {
    // começa a recarga para o próximo passo
    this.proximoPasso = millis() + this.taxa;

    let proximo = caminho.proximoPasso(
      { mundo: this.mundo, linha: this.linha, coluna: this.coluna },
      alvo,
      bloqueado,
    );

    if (proximo == null) return false;

    if (proximo.mundo == this.mundo) {
      if (proximo.linha < this.linha) this.personagem.cima();
      else if (proximo.linha > this.linha) this.personagem.baixo();
      else if (proximo.coluna < this.coluna) this.personagem.esquerda();
      else if (proximo.coluna > this.coluna) this.personagem.direita();
    }

    this.setPosicao(proximo.mundo, proximo.linha, proximo.coluna);

    return true;
  }

  desenhar() {
    this.personagem.desenhar();
  }
}
