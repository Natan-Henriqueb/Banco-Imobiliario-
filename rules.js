"use strict";

const DEFAULT_SETTINGS = {

    minPlayers: 2,

    maxPlayers: 8,

    startingMoney: 1500,

    turnTime: 90,

    doubleRollAgain: true,

    threeDoublesGoToJail: true,

    auctionEnabled: true,

    rentEnabled: true,

    tradingEnabled: true,

    chanceCardsEnabled: true,

    communityCardsEnabled: true

};

function normalizeSettings(settings = {}) {

    const result = {
        ...DEFAULT_SETTINGS,
        ...settings
    };

    result.maxPlayers =
        Math.max(
            2,
            Math.min(
                8,
                Number(result.maxPlayers)
            )
        );

    result.startingMoney =
        Math.max(
            100,
            Number(result.startingMoney)
        );

    result.turnTime =
        Math.max(
            15,
            Number(result.turnTime)
        );

    return result;

}

function canStartGame(room) {

    if (!room) {

        return {
            valid: false,
            reason: "Sala inexistente."
        };

    }

    if (
        room.players.length <
        room.settings.minPlayers
    ) {

        return {
            valid: false,
            reason:
                `É necessário ter pelo menos ${room.settings.minPlayers} jogadores.`
        };

    }

    if (
        room.state &&
        room.state.started
    ) {

        return {
            valid: false,
            reason: "A partida já começou."
        };

    }

    return {
        valid: true
    };

}

module.exports = {
    DEFAULT_SETTINGS,
    normalizeSettings,
    canStartGame
};