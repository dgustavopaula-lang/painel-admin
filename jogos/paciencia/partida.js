"use strict";

const motor = typeof module !== "undefined"
    ? require("./engine.js")
    : { novaPartida, podeEmpilhar, podeFundacao };

function comprar(p){
    if(!p.estoque.length){
        if(!p.descarte.length) return false;

        p.estoque=p.descarte.reverse().map(c=>({
            ...c, aberta:false
        }));

        p.descarte=[];
        p.jogadas++;
        return true;
    }

    const carta=p.estoque.pop();
    carta.aberta=true;
    p.descarte.push(carta);
    p.jogadas++;
    return true;
}

function origemCartas(p,origem){
    if(origem.tipo==="descarte"){
        return p.descarte.slice(-1);
    }

    if(origem.tipo==="coluna"){
        const coluna=p.colunas[origem.coluna];

        if(!coluna ||
            !Number.isInteger(origem.indice) ||
            origem.indice<0 ||
            origem.indice>=coluna.length)
            return [];

        const cartas=coluna.slice(origem.indice);

        if(!cartas.every(c=>c.aberta))
            return [];

        for(let i=1;i<cartas.length;i++){
            if(!motor.podeEmpilhar(cartas[i],cartas[i-1]))
                return [];
        }

        return cartas;
    }

    return [];
}

function retirar(p,origem){
    if(origem.tipo==="descarte"){
        p.descarte.pop();
    }else{
        const coluna=p.colunas[origem.coluna];
        coluna.splice(origem.indice);

        const ultima=coluna.at(-1);

        if(ultima && !ultima.aberta){
            ultima.aberta=true;
            p.pontuacao+=5;
        }
    }
}

function mover(p,origem,destino){
    const cartas=origemCartas(p,origem);

    if(!cartas.length) return false;

    if(destino.tipo==="coluna"){
        const coluna=p.colunas[destino.coluna];

        if(!coluna) return false;

        if(origem.tipo==="coluna" &&
           origem.coluna===destino.coluna)
            return false;

        if(!motor.podeEmpilhar(cartas[0],coluna.at(-1)))
            return false;

        retirar(p,origem);
        coluna.push(...cartas);
        p.pontuacao+=5;

    }else if(destino.tipo==="fundacao"){
        const pilha=p.fundacoes[destino.indice];

        if(!pilha || cartas.length!==1)
            return false;

        if(!motor.podeFundacao(cartas[0],pilha))
            return false;

        retirar(p,origem);
        pilha.push(cartas[0]);
        p.pontuacao+=10;

    }else{
        return false;
    }

    p.jogadas++;
    return true;
}

function venceu(p){
    return p.fundacoes.every(f=>f.length===13);
}

if(typeof module!=="undefined"){
    module.exports={comprar,mover,venceu};
}
