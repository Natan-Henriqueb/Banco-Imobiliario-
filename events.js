"use strict";

function createGameEvent(
    type,
    message,
    data = {}
) {

    return {

        id:
            `event-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 7)}`,

        type,

        message,

        data,

        timestamp: Date.now()

    };

}

module.exports = {
    createGameEvent
};