"use strict";

const chanceCards = [

    {
        id: "chance-1",
        title: "Investimento",
        text: "Você recebeu um retorno inesperado.",
        type: "money",
        value: 100
    },

    {
        id: "chance-2",
        title: "Despesa",
        text: "Pague uma despesa inesperada.",
        type: "money",
        value: -75
    },

    {
        id: "chance-3",
        title: "Avanço",
        text: "Avance 3 casas.",
        type: "move",
        value: 3
    },

    {
        id: "chance-4",
        title: "Início",
        text: "Avance até o INÍCIO.",
        type: "goto",
        value: 0
    },

    {
        id: "chance-5",
        title: "Prisão",
        text: "Vá diretamente para a prisão.",
        type: "jail"
    }

];

const communityCards = [

    {
        id: "community-1",
        title: "Bonificação",
        text: "Receba uma bonificação.",
        type: "money",
        value: 100
    },

    {
        id: "community-2",
        title: "Manutenção",
        text: "Pague uma taxa de manutenção.",
        type: "money",
        value: -50
    },

    {
        id: "community-3",
        title: "Investimento",
        text: "Receba o retorno de um investimento.",
        type: "money",
        value: 200
    },

    {
        id: "community-4",
        title: "Presente",
        text: "Receba dinheiro do banco.",
        type: "money",
        value: 150
    }

];

function randomCard(deck) {

    const index =
        Math.floor(
            Math.random() * deck.length
        );

    return {
        ...deck[index]
    };

}

function drawChanceCard() {

    return randomCard(chanceCards);

}

function drawCommunityCard() {

    return randomCard(communityCards);

}

module.exports = {
    chanceCards,
    communityCards,
    drawChanceCard,
    drawCommunityCard
};