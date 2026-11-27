"use strict";

const JAIL_POSITION = 10;

function sendToJail(player) {

    player.position = JAIL_POSITION;

    player.inJail = true;

    player.jailTurns = 0;

}

function releaseFromJail(player) {

    player.inJail = false;

    player.jailTurns = 0;

}

function advanceJailTurn(player) {

    player.jailTurns += 1;

    if (player.jailTurns >= 3) {

        releaseFromJail(player);

        return true;

    }

    return false;

}

module.exports = {
    JAIL_POSITION,
    sendToJail,
    releaseFromJail,
    advanceJailTurn
};