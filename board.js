"use strict";

const BOARD_SIZE = 40;

const properties = [

    {
        id: 0,
        type: "start",
        name: "INÍCIO",
        price: 0
    },

    {
        id: 1,
        type: "property",
        name: "Avenida Paulista",
        price: 120,
        group: "brown",
        rent: [10, 30, 90, 160, 250, 350],
        houseCost: 50,
        mortgage: 60
    },

    {
        id: 2,
        type: "community",
        name: "Caixa da Comunidade"
    },

    {
        id: 3,
        type: "property",
        name: "Rua Augusta",
        price: 140,
        group: "brown",
        rent: [12, 36, 100, 180, 270, 400],
        houseCost: 50,
        mortgage: 70
    },

    {
        id: 4,
        type: "tax",
        name: "Imposto de Renda",
        amount: 200
    },

    {
        id: 5,
        type: "railroad",
        name: "Estação Central",
        price: 200,
        group: "railroad",
        rent: [25, 50, 100, 200],
        mortgage: 100
    },

    {
        id: 6,
        type: "property",
        name: "Copacabana",
        price: 180,
        group: "light-blue",
        rent: [14, 42, 120, 220, 330, 450],
        houseCost: 50,
        mortgage: 90
    },

    {
        id: 7,
        type: "chance",
        name: "Sorte ou Revés"
    },

    {
        id: 8,
        type: "property",
        name: "Ipanema",
        price: 180,
        group: "light-blue",
        rent: [14, 42, 120, 220, 330, 450],
        houseCost: 50,
        mortgage: 90
    },

    {
        id: 9,
        type: "property",
        name: "Leblon",
        price: 200,
        group: "light-blue",
        rent: [16, 48, 140, 260, 390, 550],
        houseCost: 50,
        mortgage: 100
    },

    {
        id: 10,
        type: "jail",
        name: "PRISÃO / VISITA"
    },

    {
        id: 11,
        type: "property",
        name: "Savassi",
        price: 220,
        group: "pink",
        rent: [18, 54, 150, 280, 420, 600],
        houseCost: 100,
        mortgage: 110
    },

    {
        id: 12,
        type: "utility",
        name: "Companhia de Energia",
        price: 150,
        group: "utility",
        mortgage: 75
    },

    {
        id: 13,
        type: "property",
        name: "Batel",
        price: 220,
        group: "pink",
        rent: [18, 54, 150, 280, 420, 600],
        houseCost: 100,
        mortgage: 110
    },

    {
        id: 14,
        type: "property",
        name: "Boa Viagem",
        price: 240,
        group: "pink",
        rent: [20, 60, 180, 320, 450, 650],
        houseCost: 100,
        mortgage: 120
    },

    {
        id: 15,
        type: "railroad",
        name: "Estação Norte",
        price: 200,
        group: "railroad",
        rent: [25, 50, 100, 200],
        mortgage: 100
    },

    {
        id: 16,
        type: "property",
        name: "Lagoa",
        price: 260,
        group: "orange",
        rent: [22, 66, 200, 360, 520, 700],
        houseCost: 100,
        mortgage: 130
    },

    {
        id: 17,
        type: "community",
        name: "Caixa da Comunidade"
    },

    {
        id: 18,
        type: "property",
        name: "Jardins",
        price: 260,
        group: "orange",
        rent: [22, 66, 200, 360, 520, 700],
        houseCost: 100,
        mortgage: 130
    },

    {
        id: 19,
        type: "property",
        name: "Moema",
        price: 280,
        group: "orange",
        rent: [24, 72, 220, 400, 600, 800],
        houseCost: 100,
        mortgage: 140
    },

    {
        id: 20,
        type: "free-parking",
        name: "ESTACIONAMENTO LIVRE"
    },

    {
        id: 21,
        type: "property",
        name: "Centro Histórico",
        price: 300,
        group: "red",
        rent: [26, 78, 230, 420, 620, 850],
        houseCost: 150,
        mortgage: 150
    },

    {
        id: 22,
        type: "chance",
        name: "Sorte ou Revés"
    },

    {
        id: 23,
        type: "property",
        name: "Vila Madalena",
        price: 300,
        group: "red",
        rent: [26, 78, 230, 420, 620, 850],
        houseCost: 150,
        mortgage: 150
    },

    {
        id: 24,
        type: "property",
        name: "Pinheiros",
        price: 320,
        group: "red",
        rent: [28, 84, 250, 450, 650, 900],
        houseCost: 150,
        mortgage: 160
    },

    {
        id: 25,
        type: "railroad",
        name: "Estação Sul",
        price: 200,
        group: "railroad",
        rent: [25, 50, 100, 200],
        mortgage: 100
    },

    {
        id: 26,
        type: "property",
        name: "Barra",
        price: 350,
        group: "yellow",
        rent: [35, 105, 320, 580, 760, 1000],
        houseCost: 200,
        mortgage: 175
    },

    {
        id: 27,
        type: "property",
        name: "Moinhos de Vento",
        price: 350,
        group: "yellow",
        rent: [35, 105, 320, 580, 760, 1000],
        houseCost: 200,
        mortgage: 175
    },

    {
        id: 28,
        type: "utility",
        name: "Companhia de Água",
        price: 150,
        group: "utility",
        mortgage: 75
    },

    {
        id: 29,
        type: "property",
        name: "Faria Lima",
        price: 380,
        group: "yellow",
        rent: [40, 120, 360, 650, 850, 1100],
        houseCost: 200,
        mortgage: 190
    },

    {
        id: 30,
        type: "go-to-jail",
        name: "VÁ PARA A PRISÃO"
    },

    {
        id: 31,
        type: "property",
        name: "Oscar Freire",
        price: 400,
        group: "green",
        rent: [50, 150, 450, 700, 900, 1200],
        houseCost: 200,
        mortgage: 200
    },

    {
        id: 32,
        type: "property",
        name: "Oscar Niemeyer",
        price: 420,
        group: "green",
        rent: [50, 150, 450, 700, 900, 1200],
        houseCost: 200,
        mortgage: 210
    },

    {
        id: 33,
        type: "community",
        name: "Caixa da Comunidade"
    },

    {
        id: 34,
        type: "property",
        name: "Brasília",
        price: 440,
        group: "green",
        rent: [55, 165, 500, 750, 950, 1250],
        houseCost: 200,
        mortgage: 220
    },

    {
        id: 35,
        type: "railroad",
        name: "Estação Oeste",
        price: 200,
        group: "railroad",
        rent: [25, 50, 100, 200],
        mortgage: 100
    },

    {
        id: 36,
        type: "chance",
        name: "Sorte ou Revés"
    },

    {
        id: 37,
        type: "property",
        name: "Avenida Atlântica",
        price: 500,
        group: "dark-blue",
        rent: [60, 180, 550, 800, 1000, 1400],
        houseCost: 200,
        mortgage: 250
    },

    {
        id: 38,
        type: "tax",
        name: "Super Imposto",
        amount: 100
    },

    {
        id: 39,
        type: "property",
        name: "Avenida Europa",
        price: 550,
        group: "dark-blue",
        rent: [70, 210, 600, 900, 1100, 1500],
        houseCost: 200,
        mortgage: 275
    }

];

function getProperty(id) {

    return properties.find(
        property => property.id === id
    );

}

function getPropertyOwner(players, propertyId) {

    return players.find(
        player =>
            player.properties.includes(propertyId)
    );

}

function getGroupProperties(group) {

    return properties.filter(
        property => property.group === group
    );

}

function getBoard() {

    return properties.map(
        property => ({ ...property })
    );

}

module.exports = {
    BOARD_SIZE,
    properties,
    getProperty,
    getPropertyOwner,
    getGroupProperties,
    getBoard
};