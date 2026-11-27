"use strict";

const {
    getProperty,
    getPropertyOwner,
    getGroupProperties
} = require("./board");

function buyProperty(
    player,
    propertyId
) {

    const property =
        getProperty(propertyId);

    if (!property) {

        throw new Error(
            "Propriedade inexistente."
        );

    }

    if (
        ![
            "property",
            "railroad",
            "utility"
        ].includes(property.type)
    ) {

        throw new Error(
            "Esta casa não pode ser comprada."
        );

    }

    if (
        player.money <
        property.price
    ) {

        throw new Error(
            "Dinheiro insuficiente."
        );

    }

    player.money -= property.price;

    player.properties.push(
        property.id
    );

    player.statistics.propertiesBought += 1;

    return property;

}

function calculateRent(
    property,
    owner,
    diceTotal = 0
) {

    if (property.type === "railroad") {

        const count =
            owner.properties.filter(
                id =>
                    getProperty(id)?.type ===
                    "railroad"
            ).length;

        return (
            property.rent[
                Math.max(
                    0,
                    count - 1
                )
            ] || 25
        );

    }

    if (property.type === "utility") {

        return (
            diceTotal *
            4
        );

    }

    const houses =
        owner.houses[property.id] || 0;

    if (houses <= 0) {

        return property.rent[0];

    }

    return (
        property.rent[
            Math.min(
                houses,
                property.rent.length - 1
            )
        ]
    );

}

function ownsCompleteGroup(
    player,
    group
) {

    const groupProperties =
        getGroupProperties(group);

    return groupProperties.every(
        property =>
            player.properties.includes(
                property.id
            )
    );

}

module.exports = {
    buyProperty,
    calculateRent,
    ownsCompleteGroup,
    getPropertyOwner
};