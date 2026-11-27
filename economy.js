"use strict";

function addMoney(player, amount) {

    amount = Number(amount) || 0;

    player.money += amount;

    if (amount > 0) {
        player.statistics.moneyEarned += amount;
    }

    return player.money;

}

function removeMoney(player, amount) {

    amount = Math.max(
        0,
        Number(amount) || 0
    );

    player.money -= amount;

    player.statistics.moneySpent += amount;

    return player.money;

}

function transferMoney(from, to, amount) {

    amount = Math.max(
        0,
        Number(amount) || 0
    );

    removeMoney(from, amount);
    addMoney(to, amount);

    return amount;

}

function canAfford(player, amount) {

    return player.money >= amount;

}

function isBankrupt(player) {

    return player.money < 0;

}

module.exports = {
    addMoney,
    removeMoney,
    transferMoney,
    canAfford,
    isBankrupt
};