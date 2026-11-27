"use strict";

function createTrade(fromPlayer, toPlayer) {

    return {

        id:
            `trade-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 8)}`,

        from: fromPlayer.id,

        to: toPlayer.id,

        offeredMoney: 0,

        requestedMoney: 0,

        offeredProperties: [],

        requestedProperties: [],

        status: "pending",

        createdAt: Date.now()

    };

}

function validateTrade(trade, players) {

    const from =
        players.find(
            player => player.id === trade.from
        );

    const to =
        players.find(
            player => player.id === trade.to
        );

    if (!from || !to) {

        return {
            valid: false,
            reason: "Jogador não encontrado."
        };

    }

    if (
        from.money <
        Number(trade.offeredMoney || 0)
    ) {

        return {
            valid: false,
            reason: "Dinheiro insuficiente."
        };

    }

    if (
        to.money <
        Number(trade.requestedMoney || 0)
    ) {

        return {
            valid: false,
            reason: "O outro jogador não possui dinheiro suficiente."
        };

    }

    for (
        const propertyId
        of trade.offeredProperties || []
    ) {

        if (
            !from.properties.includes(
                propertyId
            )
        ) {

            return {
                valid: false,
                reason: "Propriedade oferecida não pertence ao jogador."
            };

        }

    }

    for (
        const propertyId
        of trade.requestedProperties || []
    ) {

        if (
            !to.properties.includes(
                propertyId
            )
        ) {

            return {
                valid: false,
                reason: "Propriedade solicitada não pertence ao outro jogador."
            };

        }

    }

    return {
        valid: true
    };

}

function executeTrade(trade, players) {

    const validation =
        validateTrade(
            trade,
            players
        );

    if (!validation.valid) {

        throw new Error(
            validation.reason
        );

    }

    const from =
        players.find(
            player =>
                player.id === trade.from
        );

    const to =
        players.find(
            player =>
                player.id === trade.to
        );

    const offeredMoney =
        Number(trade.offeredMoney || 0);

    const requestedMoney =
        Number(trade.requestedMoney || 0);

    from.money -= offeredMoney;
    to.money += offeredMoney;

    to.money -= requestedMoney;
    from.money += requestedMoney;

    for (
        const propertyId
        of trade.offeredProperties || []
    ) {

        from.properties =
            from.properties.filter(
                id => id !== propertyId
            );

        to.properties.push(
            propertyId
        );

    }

    for (
        const propertyId
        of trade.requestedProperties || []
    ) {

        to.properties =
            to.properties.filter(
                id => id !== propertyId
            );

        from.properties.push(
            propertyId
        );

    }

    trade.status = "accepted";

    return trade;

}

module.exports = {
    createTrade,
    validateTrade,
    executeTrade
};