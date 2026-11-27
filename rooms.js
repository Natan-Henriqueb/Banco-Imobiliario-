"use strict";

const {
    createPlayer
} = require("./players");

const {
    createGameState,
    handleAction
} = require("./game");

const {
    normalizeSettings,
    canStartGame
} = require("./rules");

const rooms = new Map();

function generateRoomCode() {

    const characters =
        "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let code = "";

    do {

        code = "";

        for (
            let i = 0;
            i < 5;
            i++
        ) {

            code +=
                characters[
                    Math.floor(
                        Math.random() *
                        characters.length
                    )
                ];

        }

    } while (
        rooms.has(code)
    );

    return code;

}

function createRoom(
    hostId,
    hostName,
    settings
) {

    const code =
        generateRoomCode();

    const normalized =
        normalizeSettings(
            settings
        );

    const room = {

        code,

        hostId,

        settings: normalized,

        players: [],

        state: null,

        createdAt:
            Date.now(),

        lastActivity:
            Date.now()

    };

    const player =
        createPlayer(
            hostId,
            hostName,
            0
        );

    player.ready = true;

    room.players.push(
        player
    );

    rooms.set(
        code,
        room
    );

    return room;

}

function getRoom(code) {

    if (!code) {
        return null;
    }

    return rooms.get(
        String(code)
            .trim()
            .toUpperCase()
    ) || null;

}

function joinRoom(
    playerId,
    code,
    name
) {

    const room =
        getRoom(code);

    if (!room) {

        throw new Error(
            "Sala não encontrada."
        );

    }

    if (
        room.state &&
        room.state.started
    ) {

        throw new Error(
            "A partida já começou."
        );

    }

    if (
        room.players.length >=
        room.settings.maxPlayers
    ) {

        throw new Error(
            "A sala está cheia."
        );

    }

    const cleanName =
        String(name || "")
            .trim()
            .slice(0, 20);

    if (!cleanName) {

        throw new Error(
            "Digite um nome."
        );

    }

    const alreadyExists =
        room.players.some(
            player =>
                player.name.toLowerCase() ===
                cleanName.toLowerCase()
        );

    if (alreadyExists) {

        throw new Error(
            "Este nome já está sendo usado na sala."
        );

    }

    const player =
        createPlayer(
            playerId,
            cleanName,
            room.players.length
        );

    room.players.push(
        player
    );

    room.lastActivity =
        Date.now();

    return room;

}

function leaveRoom(
    playerId,
    code
) {

    const room =
        getRoom(code);

    if (!room) {
        return null;
    }

    const index =
        room.players.findIndex(
            player =>
                player.id === playerId
        );

    if (index === -1) {
        return room;
    }

    room.players.splice(
        index,
        1
    );

    if (
        room.players.length === 0
    ) {

        rooms.delete(
            room.code
        );

        return null;

    }

    if (
        room.hostId ===
        playerId
    ) {

        room.hostId =
            room.players[0].id;

    }

    room.lastActivity =
        Date.now();

    return room;

}

function startGame(
    playerId,
    code
) {

    const room =
        getRoom(code);

    if (!room) {

        throw new Error(
            "Sala não encontrada."
        );

    }

    if (
        room.hostId !==
        playerId
    ) {

        throw new Error(
            "Somente o anfitrião pode iniciar a partida."
        );

    }

    const validation =
        canStartGame(
            room
        );

    if (!validation.valid) {

        throw new Error(
            validation.reason
        );

    }

    room.state =
        createGameState(
            room.players,
            room.settings
        );

    room.lastActivity =
        Date.now();

    return room;

}

function handleGameAction(
    playerId,
    code,
    action,
    payload
) {

    const room =
        getRoom(code);

    if (!room) {

        throw new Error(
            "Sala não encontrada."
        );

    }

    if (!room.state) {

        throw new Error(
            "A partida ainda não começou."
        );

    }

    handleAction(
        room.state,
        playerId,
        action,
        payload
    );

    room.lastActivity =
        Date.now();

    return room;

}

function listRooms() {

    return Array.from(
        rooms.values()
    ).map(
        room => ({

            code:
                room.code,

            players:
                room.players.length,

            maxPlayers:
                room.settings.maxPlayers,

            started:
                Boolean(room.state),

            createdAt:
                room.createdAt

        })
    );

}

module.exports = {
    createRoom,
    getRoom,
    joinRoom,
    leaveRoom,
    startGame,
    handleGameAction,
    listRooms
};