"use strict";

function criarBaralho(){
    const naipes = ["♠","♥","♣","♦"];
    const cartas = [];

    for(const naipe of naipes){
        for(let valor=1;valor<=13;valor++){
            cartas.push({
                naipe,
                valor,
                aberta:false,
                cor:["♥","♦"].includes(naipe)
                    ?"vermelha":"preta"
            });
        }
    }

    return cartas;
}

function embaralhar(cartas){
    const b = [...cartas];

    for(let i=b.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [b[i],b[j]]=[b[j],b[i]];
    }

    return b;
}

function novaPartida(){
    const baralho=embaralhar(criarBaralho());
    const colunas=[];

    for(let i=0;i<7;i++){
        const coluna=baralho.splice(0,i+1);
        coluna[coluna.length-1].aberta=true;
        colunas.push(coluna);
    }

    return {
        colunas,
        estoque:baralho,
        descarte:[],
        fundacoes:[[],[],[],[]],
        pontuacao:0,
        jogadas:0
    };
}

function podeEmpilhar(carta,destino){
    if(!carta?.aberta) return false;
    if(!destino) return carta.valor===13;

    return destino.aberta &&
        carta.cor!==destino.cor &&
        carta.valor===destino.valor-1;
}

function podeFundacao(carta,pilha){
    if(!carta?.aberta) return false;
    if(!pilha.length) return carta.valor===1;

    const ultima=pilha[pilha.length-1];

    return carta.naipe===ultima.naipe &&
        carta.valor===ultima.valor+1;
}

if(typeof module!=="undefined"){
    module.exports={
        criarBaralho,
        embaralhar,
        novaPartida,
        podeEmpilhar,
        podeFundacao
    };
}
