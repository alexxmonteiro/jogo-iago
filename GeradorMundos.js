class GeradorMundos {
  static PORTAS = [52, 63, 65, 76];
  static PORTAO = 84;
  static TILE_PREENCHIMENTO = 61;
  static TILE_CHAO = 98;
  static TILES_DE_DENTRO = [99, 100, 101, 107];
  static LINHAS_VISIVEIS = 4;

  // só estes blocos têm colisão: paredes, portão, cadeiras, mesas e plantas
  // (as portas também, mas elas já estão em PORTAS)
  static TILES_SOLIDOS = [
    48, 49, 50, 60, 61, 62, 72, 73, 74, 84, 121, 124, 133, 134, 135, 136, 138,
  ];

  constructor(mapa) {
    this.mapa = mapa;
    this.linhas = mapa.cenario.length;
    this.colunas = mapa.cenario[0].length;
    this.colisoes = this.criarColisoes();
    this.regioes = [];
    this.indiceRegiao = [];
  }

  ehSolido(tile) {
    return (
      GeradorMundos.TILES_SOLIDOS.indexOf(tile) >= 0 || this.ehPorta(tile)
    );
  }

  // a colisão sai do tipo de cada bloco, então nada fica invisível
  criarColisoes() {
    let colisoes = [];

    for (let lin = 0; lin < this.linhas; lin++) {
      colisoes.push([]);

      for (let col = 0; col < this.colunas; col++) {
        let tile = this.mapa.cenario[lin][col];

        colisoes[lin].push(this.ehSolido(tile) ? 1 : 0);
      }
    }

    return colisoes;
  }

  gerar() {
    this.identificarRegioes();

    let mundos = {};
    mundos["fora"] = this.criarMundoFora();

    for (let i = 1; i < this.regioes.length; i++) {
      mundos[this.getNomeRegiao(i)] = this.criarMundoSala(i);
    }

    this.criarEventos(mundos);

    for (let nome of Object.keys(mundos)) {
      mundos[nome].nome = nome;
    }

    return mundos;
  }

  getNomeRegiao(indice) {
    if (indice == 0) return "fora";

    return "sala" + indice;
  }

  getOrigem(indice) {
    if (indice == 0) return { linha: 0, coluna: 0 };

    let regiao = this.regioes[indice];

    return {
      linha: Math.max(0, regiao.linhaMin - 1),
      coluna: Math.max(0, regiao.colunaMin - 1),
    };
  }

  ehPorta(tile) {
    return (
      GeradorMundos.PORTAS.indexOf(tile) >= 0 || tile == GeradorMundos.PORTAO
    );
  }

  ehCaminhavel(linha, coluna) {
    return (
      this.colisoes[linha][coluna] == 0 &&
      !this.ehPorta(this.mapa.cenario[linha][coluna])
    );
  }

  getVizinhos(linha, coluna) {
    let candidatos = [
      { linha: linha - 1, coluna },
      { linha: linha + 1, coluna },
      { linha, coluna: coluna - 1 },
      { linha, coluna: coluna + 1 },
    ];
    let vizinhos = [];

    for (let c of candidatos) {
      if (
        c.linha >= 0 &&
        c.coluna >= 0 &&
        c.linha < this.linhas &&
        c.coluna < this.colunas
      ) {
        vizinhos.push(c);
      }
    }

    return vizinhos;
  }

  // vizinhos caminháveis de um bloco, já com o índice da região de cada um
  getBlocosVizinhos(linha, coluna) {
    let blocos = [];

    for (let v of this.getVizinhos(linha, coluna)) {
      if (this.ehCaminhavel(v.linha, v.coluna)) {
        blocos.push({
          linha: v.linha,
          coluna: v.coluna,
          regiao: this.indiceRegiao[v.linha][v.coluna],
        });
      }
    }

    return blocos;
  }

  identificarRegioes() {
    this.regioes = [];
    this.indiceRegiao = [];

    for (let lin = 0; lin < this.linhas; lin++) {
      this.indiceRegiao.push(new Array(this.colunas).fill(-1));
    }

    for (let lin = 0; lin < this.linhas; lin++) {
      for (let col = 0; col < this.colunas; col++) {
        if (this.ehCaminhavel(lin, col) && this.indiceRegiao[lin][col] == -1) {
          this.regioes.push(
            this.preencherRegiao(lin, col, this.regioes.length),
          );
        }
      }
    }

    // a maior região é a área de fora e ela vira a região 0
    let maior = 0;
    for (let i = 1; i < this.regioes.length; i++) {
      if (this.regioes[i].blocos.length > this.regioes[maior].blocos.length) {
        maior = i;
      }
    }
    let fora = this.regioes.splice(maior, 1)[0];
    this.regioes.unshift(fora);

    for (let i = 0; i < this.regioes.length; i++) {
      for (let b of this.regioes[i].blocos) {
        this.indiceRegiao[b.linha][b.coluna] = i;
      }
    }
  }

  preencherRegiao(linha, coluna, indice) {
    let regiao = {
      blocos: [],
      linhaMin: linha,
      linhaMax: linha,
      colunaMin: coluna,
      colunaMax: coluna,
    };
    let pilha = [{ linha, coluna }];
    this.indiceRegiao[linha][coluna] = indice;

    while (pilha.length > 0) {
      let atual = pilha.pop();
      regiao.blocos.push(atual);
      regiao.linhaMin = Math.min(regiao.linhaMin, atual.linha);
      regiao.linhaMax = Math.max(regiao.linhaMax, atual.linha);
      regiao.colunaMin = Math.min(regiao.colunaMin, atual.coluna);
      regiao.colunaMax = Math.max(regiao.colunaMax, atual.coluna);

      for (let v of this.getVizinhos(atual.linha, atual.coluna)) {
        if (
          this.ehCaminhavel(v.linha, v.coluna) &&
          this.indiceRegiao[v.linha][v.coluna] == -1
        ) {
          this.indiceRegiao[v.linha][v.coluna] = indice;
          pilha.push(v);
        }
      }
    }

    return regiao;
  }

  copiarMatriz(matriz, linhaInicial, linhaFinal, colunaInicial, colunaFinal) {
    let copia = [];

    for (let lin = linhaInicial; lin <= linhaFinal; lin++) {
      copia.push(matriz[lin].slice(colunaInicial, colunaFinal + 1));
    }

    return copia;
  }

  criarMundo(cenario, colisoes) {
    let acoes = [];

    for (let lin = 0; lin < cenario.length; lin++) {
      acoes.push(new Array(cenario[0].length).fill(0));
    }

    return {
      inicio: { linha: 0, coluna: 0 },
      itens: [],
      cenario,
      colisoes,
      acoes,
      eventos: [this.criarEventoVazio()],
    };
  }

  criarEventoVazio() {
    return {
      direcao: null,
      blocoFrente: null,
      dialogo: null,
      destino: null,
      portao: false,
    };
  }

  criarMundoFora() {
    let mundo = this.criarMundo(
      this.copiarMatriz(
        this.mapa.cenario,
        0,
        this.linhas - 1,
        0,
        this.colunas - 1,
      ),
      this.copiarMatriz(
        this.colisoes,
        0,
        this.linhas - 1,
        0,
        this.colunas - 1,
      ),
    );

    // o interior de cada sala vira um bloco sólido: lá dentro é outro mundo.
    // as últimas linhas ainda mostram um pouco da sala por fora
    for (let i = 1; i < this.regioes.length; i++) {
      let r = this.regioes[i];
      let primeiraVisivel = r.linhaMax - GeradorMundos.LINHAS_VISIVEIS + 1;

      for (let lin = r.linhaMin; lin <= r.linhaMax; lin++) {
        for (let col = r.colunaMin; col <= r.colunaMax; col++) {
          if (lin < primeiraVisivel) {
            mundo.cenario[lin][col] = GeradorMundos.TILE_PREENCHIMENTO;
          } else if (
            GeradorMundos.TILES_DE_DENTRO.indexOf(mundo.cenario[lin][col]) >= 0
          ) {
            // poças, cérebros e provas só existem dentro da sala
            mundo.cenario[lin][col] = GeradorMundos.TILE_CHAO;
          }

          mundo.colisoes[lin][col] = 1;
        }
      }
    }

    this.fecharPortasInternas(mundo);
    this.bloquearPortas(mundo);

    return mundo;
  }

  // portas entre duas salas não aparecem no mundo de fora
  fecharPortasInternas(mundo) {
    for (let lin = 0; lin < this.linhas; lin++) {
      for (let col = 0; col < this.colunas; col++) {
        if (!this.ehPorta(mundo.cenario[lin][col])) continue;

        let paraFora = false;
        for (let v of this.getBlocosVizinhos(lin, col)) {
          if (v.regiao == 0) paraFora = true;
        }

        if (!paraFora) {
          mundo.cenario[lin][col] = this.getTileParede(mundo, lin, col);
        }
      }
    }
  }

  getTileParede(mundo, linha, coluna) {
    for (let v of this.getVizinhos(linha, coluna)) {
      let tile = mundo.cenario[v.linha][v.coluna];

      if (
        mundo.colisoes[v.linha][v.coluna] == 1 &&
        !this.ehPorta(tile) &&
        tile != GeradorMundos.TILE_PREENCHIMENTO
      ) {
        return tile;
      }
    }

    return GeradorMundos.TILE_PREENCHIMENTO;
  }

  // as portas têm colisão: o aluno chega perto e aperta ESPAÇO para usar
  bloquearPortas(mundo) {
    for (let lin = 0; lin < mundo.cenario.length; lin++) {
      for (let col = 0; col < mundo.cenario[0].length; col++) {
        if (this.ehPorta(mundo.cenario[lin][col])) {
          mundo.colisoes[lin][col] = 1;
        }
      }
    }
  }

  criarMundoSala(indice) {
    let regiao = this.regioes[indice];
    let origem = this.getOrigem(indice);
    let linhaFinal = Math.min(this.linhas - 1, regiao.linhaMax + 1);
    let colunaFinal = Math.min(this.colunas - 1, regiao.colunaMax + 1);

    let mundo = this.criarMundo(
      this.copiarMatriz(
        this.mapa.cenario,
        origem.linha,
        linhaFinal,
        origem.coluna,
        colunaFinal,
      ),
      this.copiarMatriz(
        this.colisoes,
        origem.linha,
        linhaFinal,
        origem.coluna,
        colunaFinal,
      ),
    );

    mundo.inicio = {
      linha: regiao.linhaMin - origem.linha,
      coluna: regiao.colunaMin - origem.coluna,
    };
    this.bloquearPortas(mundo);

    return mundo;
  }

  criarEventos(mundos) {
    for (let lin = 0; lin < this.linhas; lin++) {
      for (let col = 0; col < this.colunas; col++) {
        let tile = this.mapa.cenario[lin][col];
        if (!this.ehPorta(tile)) continue;

        let vizinhos = this.getBlocosVizinhos(lin, col);

        if (tile == GeradorMundos.PORTAO) {
          for (let v of vizinhos) {
            this.criarEventoPortao(mundos, v, lin, col);
          }
        } else if (
          vizinhos.length == 2 &&
          vizinhos[0].regiao != vizinhos[1].regiao
        ) {
          this.criarEventoPorta(mundos, vizinhos[0], vizinhos[1], lin, col);
          this.criarEventoPorta(mundos, vizinhos[1], vizinhos[0], lin, col);
        }
      }
    }
  }

  criarEventoPorta(mundos, origem, destino, linha, coluna) {
    let base = this.getOrigem(origem.regiao);
    let baseDestino = this.getOrigem(destino.regiao);
    let mundo = mundos[this.getNomeRegiao(origem.regiao)];

    mundo.eventos.push({
      direcao: -1,
      blocoFrente: { linha: linha - base.linha, coluna: coluna - base.coluna },
      dialogo: null,
      destino: {
        mundo: this.getNomeRegiao(destino.regiao),
        local: {
          linha: destino.linha - baseDestino.linha,
          coluna: destino.coluna - baseDestino.coluna,
        },
      },
      portao: false,
    });
  }

  criarEventoPortao(mundos, origem, linha, coluna) {
    let base = this.getOrigem(origem.regiao);
    let mundo = mundos[this.getNomeRegiao(origem.regiao)];

    mundo.eventos.push({
      direcao: -1,
      blocoFrente: { linha: linha - base.linha, coluna: coluna - base.coluna },
      dialogo: null,
      destino: null,
      portao: true,
    });
  }
}
