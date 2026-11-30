// Cache simples em memoria: cada item tem um prazo de validade
class CacheEmMemoria {
  constructor(tempoDeVidaMs, limiteDeItens = 500) {
    this.tempoDeVidaMs = tempoDeVidaMs;
    this.limiteDeItens = limiteDeItens;
    this.itens = new Map();
  }

  // Devolve o valor guardado, ou undefined se nao existe ou ja venceu
  obter(chave) {
    const item = this.itens.get(chave);
    if (!item) return undefined;

    if (Date.now() > item.expiraEm) {
      this.itens.delete(chave);
      return undefined;
    }
    return item.valor;
  }

  // Guarda um valor. Se estiver cheio, remove o mais antigo
  guardar(chave, valor) {
    if (!this.itens.has(chave) && this.itens.size >= this.limiteDeItens) {
      const maisAntigo = this.itens.keys().next().value;
      this.itens.delete(maisAntigo);
    }
    this.itens.set(chave, { valor, expiraEm: Date.now() + this.tempoDeVidaMs });
  }

  // Usa o guardado; se nao houver, executa a busca e guarda o resultado
  async obterOuBuscar(chave, funcaoDeBusca) {
    const guardado = this.obter(chave);
    if (guardado !== undefined) return guardado;

    const valor = await funcaoDeBusca();
    this.guardar(chave, valor);
    return valor;
  }
}

module.exports = CacheEmMemoria;