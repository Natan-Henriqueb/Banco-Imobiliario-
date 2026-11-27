"use strict";

function randomDie() {

    return Math.floor(
        Math.random() * 6
    ) + 1;

}

function rollDice() {

    const first = randomDie();
    const second = randomDie();

    return {

        first,

        second,

        total:
            first + second,

        doubles:
            first === second

    };

}

module.exports = {
    randomDie,
    rollDice
};