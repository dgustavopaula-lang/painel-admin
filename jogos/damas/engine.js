"use strict";

function criarTabuleiro() {
    return Array.from({ length: 8 }, (_, linha) =>
        Array.from({ length: 8 }, (_, coluna) => {
            if ((linha + coluna) % 2 === 0) return null;
            if (linha < 3) return "preta";
            if (linha > 4) return "branca";
            return null;
        })
    );
}

function movimentos(tabuleiro, linha, coluna) {
    const peca = tabuleiro[linha]?.[coluna];
    if (!peca) return [];

    const direcao = peca === "branca" ? -1 : 1;
    const resultado = [];

    for (const lateral of [-1, 1]) {
        const l = linha + direcao;
        const c = coluna + lateral;

        if (tabuleiro[l]?.[c] === null) {
            resultado.push({ linha: l, coluna: c });
        }
    }

    return resultado;
}

if (typeof module !== "undefined") {
    module.exports = { criarTabuleiro, movimentos };
}
