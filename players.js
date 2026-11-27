"use strict";

const PLAYER_COLORS = [
    "#e53935",
    "#1e88e5",
    "#43a047",
    "#fdd835",
    "#8e24aa",
    "#fb8c00",
    "#00acc1",
    "#6d4c41"
];

function createPlayer(id, name, index = 0) {

    const cleanName = String(name || "Jogador")
        .trim()
        .slice(0, 20);

    return {

        id,

        name: cleanName || `Jogador ${index + 1}`,

        color:
            PLAYER_COLORS[
                index % PLAYER_COLORS.length
            ],

        position: 0,

        money: 1500,

        properties: [],

        houses: {},

        hotels: {},

        ready: true,

        connected: true,

        bankrupt: false,

        inJail: false,

        jailTurns: 0,

        doublesCount: 0,

        getOutOfJailCards: 0,

        statistics: {
            turns: 0,
            propertiesBought: 0,
            rentPaid: 0,
            rentReceived: 0,
            moneyEarned: 0,
            moneySpent: 0
        }

    };

}

function resetPlayerForGame(player, startingMoney = 1500) {

    player.position = 0;

    player.money = startingMoney;

    player.properties = [];

    player.houses = {};

    player.hotels = {};

    player.ready = true;

    player.bankrupt = false;

    player.inJail = false;

    player.jailTurns = 0;

    player.doublesCount = 0;

    player.getOutOfJailCards = 0;

    return player;

}

function findPlayer(players, id) {

    return players.find(
        (player) => player.id === id
    );

}

function isAlive(player) {

    return Boolean(
        player &&
        !player.bankrupt
    );

}

module.exports = {
    PLAYER_COLORS,
    createPlayer,
    resetPlayerForGame,
    findPlayer,
    isAlive
};