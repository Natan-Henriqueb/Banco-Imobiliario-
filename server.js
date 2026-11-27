"use strict";

const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const {
    createRoom,
    joinRoom,
    leaveRoom,
    getRoom,
    listRooms,
    startGame,
    handleGameAction
} = require("./server/rooms");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

/*
============================================================
CONFIGURAÇÕES
============================================================
*/

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

/*
============================================================
CONTROLE DE DESCONEXÕES
============================================================
*/

/*
    Quando o jogador troca de página, o navegador pode fechar
    o Socket.IO antigo antes de abrir o novo.

    Por isso não removemos imediatamente o jogador da sala.
    Damos alguns segundos para o game.html se reconectar.
*/

const disconnectTimers = new Map();

const RECONNECT_TIME = 10000;

/*
============================================================
STATUS
============================================================
*/

app.get("/api/status", (req, res) => {
    res.json({
        online: true,
        game: "BANCO IMOBILIARIO",
        multiplayer: true,
        rooms: listRooms().length,
        timestamp: Date.now()
    });
});

/*
============================================================
LISTAR SALAS
============================================================
*/

app.get("/api/rooms", (req, res) => {
    res.json({
        success: true,
        rooms: listRooms()
    });
});

/*
============================================================
ROTA PRINCIPAL
============================================================
*/

app.get("*", (req, res) => {
    if (req.path.startsWith("/api/")) {
        return res.status(404).json({
            success: false,
            error: "Rota não encontrada."
        });
    }

    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

/*
============================================================
SOCKET.IO
============================================================
*/

io.on("connection", (socket) => {

    console.log(
        `Jogador conectado: ${socket.id}`
    );

    /*
    ========================================================
    CRIAR SALA
    ========================================================
    */

    socket.on("room:create", (data, callback) => {

        try {

            /*
                O create-room.html envia "nickname".
                Também aceitamos "name".
            */

            const name =
                data?.nickname ||
                data?.name;

            const settings =
                data?.settings || {};

            if (!name) {
                throw new Error(
                    "Digite seu nome para criar a sala."
                );
            }

            const room = createRoom(
                socket.id,
                name,
                settings
            );

            socket.join(room.code);

            const safeRoom =
                sanitizeRoom(room);

            /*
                Resposta por callback
            */

            callback?.({
                success: true,
                room: safeRoom,
                playerId: socket.id
            });

            /*
                Evento para o create-room.html
            */

            socket.emit("room:created", {
                success: true,
                room: safeRoom,
                roomCode: room.code,
                code: room.code,
                playerId: socket.id,
                hostId: room.hostId
            });

            io.to(room.code).emit(
                "room:update",
                safeRoom
            );

        } catch (error) {

            console.error(
                "Erro ao criar sala:",
                error.message
            );

            callback?.({
                success: false,
                error: error.message
            });

            socket.emit("room:error", {
                success: false,
                message: error.message
            });
        }
    });

    /*
    ========================================================
    ENTRAR NA SALA
    ========================================================
    */

    socket.on("room:join", (data, callback) => {

        try {

            const code =
                String(
                    data?.code || ""
                )
                    .trim()
                    .toUpperCase();

            const name =
                data?.nickname ||
                data?.name;

            const room = joinRoom(
                socket.id,
                code,
                name
            );

            socket.join(room.code);

            const safeRoom =
                sanitizeRoom(room);

            callback?.({
                success: true,
                room: safeRoom,
                playerId: socket.id
            });

            socket.emit("room:joined", {
                success: true,
                room: safeRoom,
                roomCode: room.code,
                code: room.code,
                playerId: socket.id,
                hostId: room.hostId
            });

            io.to(room.code).emit(
                "room:update",
                safeRoom
            );

        } catch (error) {

            callback?.({
                success: false,
                error: error.message
            });

            socket.emit("room:error", {
                success: false,
                message: error.message
            });
        }
    });

    /*
    ========================================================
    RECONEXÃO DO JOGADOR
    ========================================================

    Necessário porque:

    lobby.html
        ↓
    game.html

    Cada página cria uma nova conexão Socket.IO.

    O jogador antigo tinha um socket.id antigo.
    O game.html recebe um socket.id novo.

    Aqui transferimos o jogador antigo para o novo socket.
    ========================================================
    */

    socket.on("room:reconnect", (data, callback) => {

        try {

            const code =
                String(
                    data?.roomCode ||
                    data?.code ||
                    ""
                )
                    .trim()
                    .toUpperCase();

            const oldPlayerId =
                data?.playerId || null;

            const playerName =
                String(
                    data?.playerName ||
                    data?.nickname ||
                    data?.name ||
                    ""
                )
                    .trim();

            if (!code) {
                throw new Error(
                    "Código da sala não informado."
                );
            }

            const room =
                getRoom(code);

            if (!room) {
                throw new Error(
                    "Sala não encontrada."
                );
            }

            /*
                Primeiro tentamos localizar pelo ID antigo.
            */

            let player =
                room.players.find(
                    item =>
                        item.id ===
                        oldPlayerId
                );

            /*
                Se não encontrar pelo ID,
                tentamos pelo nome.
            */

            if (
                !player &&
                playerName
            ) {
                player =
                    room.players.find(
                        item =>
                            String(
                                item.name
                            ).toLowerCase() ===
                            playerName.toLowerCase()
                    );
            }

            if (!player) {
                throw new Error(
                    "Jogador não encontrado para reconexão."
                );
            }

            /*
                Cancela uma possível remoção agendada.
            */

            if (
                disconnectTimers.has(
                    player.id
                )
            ) {
                clearTimeout(
                    disconnectTimers.get(
                        player.id
                    )
                );

                disconnectTimers.delete(
                    player.id
                );
            }

            const previousId =
                player.id;

            /*
                Atualiza o ID do jogador
                para o novo socket.
            */

            player.id =
                socket.id;

            player.connected =
                true;

            /*
                Atualiza o host caso seja o host.
            */

            if (
                room.hostId ===
                previousId
            ) {
                room.hostId =
                    socket.id;
            }

            /*
                Se a partida já começou,
                também precisamos atualizar
                o ID dentro do gameState.
            */

            if (
                room.state &&
                Array.isArray(
                    room.state.players
                )
            ) {

                const statePlayer =
                    room.state.players.find(
                        item =>
                            item.id ===
                            previousId
                    );

                if (statePlayer) {

                    statePlayer.id =
                        socket.id;

                    statePlayer.connected =
                        true;
                }
            }

            /*
                Coloca o novo socket na sala.
            */

            socket.join(room.code);

            const safeRoom =
                sanitizeRoom(room);

            callback?.({
                success: true,
                room: safeRoom,
                playerId: socket.id,
                roomCode: room.code
            });

            /*
                Envia novamente os dados
                para o jogador reconectado.
            */

            socket.emit("room:reconnected", {
                success: true,
                room: safeRoom,
                roomCode: room.code,
                code: room.code,
                playerId: socket.id,
                hostId: room.hostId
            });

            /*
                Atualiza todos os jogadores.
            */

            io.to(room.code).emit(
                "room:update",
                safeRoom
            );

            /*
                Se a partida já estiver acontecendo,
                enviamos o estado novamente.
            */

            if (room.state) {

                socket.emit(
                    "game:state",
                    sanitizeGameState(
                        room.state
                    )
                );
            }

            console.log(
                `Jogador reconectado: ${player.name} | Sala: ${room.code}`
            );

        } catch (error) {

            console.error(
                "Erro na reconexão:",
                error.message
            );

            callback?.({
                success: false,
                error: error.message
            });

            socket.emit("room:error", {
                success: false,
                message: error.message
            });
        }
    });

    /*
    ========================================================
    INICIAR PARTIDA
    ========================================================
    */

    socket.on("room:start", (data, callback) => {

        try {

            const code =
                String(
                    data?.code || ""
                )
                    .trim()
                    .toUpperCase();

            const room = startGame(
                socket.id,
                code
            );

            io.to(code).emit(
                "game:start",
                sanitizeGameState(
                    room.state
                )
            );

            callback?.({
                success: true
            });

        } catch (error) {

            callback?.({
                success: false,
                error: error.message
            });
        }
    });

    /*
    ========================================================
    AÇÕES DO JOGO
    ========================================================
    */

    socket.on("game:action", (data, callback) => {

        try {

            const code =
                String(
                    data?.code || ""
                )
                    .trim()
                    .toUpperCase();

            const action =
                data?.action;

            const payload =
                data?.payload || {};

            const room =
                handleGameAction(
                    socket.id,
                    code,
                    action,
                    payload
                );

            const state =
                sanitizeGameState(
                    room.state
                );

            io.to(code).emit(
                "game:state",
                state
            );

            callback?.({
                success: true,
                state: state
            });

        } catch (error) {

            callback?.({
                success: false,
                error: error.message
            });
        }
    });

    /*
    ========================================================
    CHAT
    ========================================================
    */

    socket.on("chat:send", (data) => {

        const code =
            String(
                data?.code || ""
            )
                .trim()
                .toUpperCase();

        const text =
            String(
                data?.text || ""
            )
                .trim()
                .slice(0, 300);

        if (!code || !text) {
            return;
        }

        const room =
            getRoom(code);

        if (!room) {
            return;
        }

        const player =
            room.players.find(
                item =>
                    item.id ===
                    socket.id
            );

        if (!player) {
            return;
        }

        io.to(code).emit(
            "chat:message",
            {
                id: Date.now(),
                playerId: player.id,
                name: player.name,
                color: player.color,
                text: text,
                timestamp: Date.now()
            }
        );
    });

    /*
    ========================================================
    MARCAR JOGADOR COMO PRONTO
    ========================================================
    */

    socket.on("room:ready", (data, callback) => {

        try {

            const code =
                String(
                    data?.code || ""
                )
                    .trim()
                    .toUpperCase();

            const room =
                getRoom(code);

            if (!room) {
                throw new Error(
                    "Sala não encontrada."
                );
            }

            const player =
                room.players.find(
                    item =>
                        item.id ===
                        socket.id
                );

            if (!player) {
                throw new Error(
                    "Jogador não está na sala."
                );
            }

            player.ready =
                !player.ready;

            io.to(code).emit(
                "room:update",
                sanitizeRoom(room)
            );

            callback?.({
                success: true,
                ready: player.ready
            });

        } catch (error) {

            callback?.({
                success: false,
                error: error.message
            });
        }
    });

    /*
    ========================================================
    ALTERAR COR
    ========================================================
    */

    socket.on("player:color", (data, callback) => {

        try {

            const code =
                String(
                    data?.code || ""
                )
                    .trim()
                    .toUpperCase();

            const color =
                String(
                    data?.color || ""
                );

            const room =
                getRoom(code);

            if (!room) {
                throw new Error(
                    "Sala não encontrada."
                );
            }

            const player =
                room.players.find(
                    item =>
                        item.id ===
                        socket.id
                );

            if (!player) {
                throw new Error(
                    "Jogador não encontrado."
                );
            }

            player.color =
                color;

            /*
                Atualiza também a cor
                no estado da partida.
            */

            if (
                room.state &&
                Array.isArray(
                    room.state.players
                )
            ) {

                const statePlayer =
                    room.state.players.find(
                        item =>
                            item.id ===
                            socket.id
                    );

                if (statePlayer) {
                    statePlayer.color =
                        color;
                }
            }

            io.to(code).emit(
                "room:update",
                sanitizeRoom(room)
            );

            callback?.({
                success: true
            });

        } catch (error) {

            callback?.({
                success: false,
                error: error.message
            });
        }
    });

    /*
    ========================================================
    SAIR DA SALA
    ========================================================
    */

    socket.on("room:leave", (data) => {

        const code =
            String(
                data?.code || ""
            )
                .trim()
                .toUpperCase();

        if (!code) {
            return;
        }

        /*
            Se o jogador sair manualmente,
            cancelamos qualquer timer.
        */

        if (
            disconnectTimers.has(
                socket.id
            )
        ) {

            clearTimeout(
                disconnectTimers.get(
                    socket.id
                )
            );

            disconnectTimers.delete(
                socket.id
            );
        }

        const room =
            leaveRoom(
                socket.id,
                code
            );

        socket.leave(code);

        if (room) {

            io.to(code).emit(
                "room:update",
                sanitizeRoom(room)
            );
        }
    });

    /*
    ========================================================
    DESCONEXÃO
    ========================================================
    */

    socket.on("disconnect", () => {

        console.log(
            `Jogador desconectado: ${socket.id}`
        );

        /*
            Não removemos imediatamente.

            Isso permite:

            lobby.html
                  ↓
            game.html
                  ↓
            novo socket
                  ↓
            room:reconnect
        */

        const timer =
            setTimeout(() => {

                disconnectTimers.delete(
                    socket.id
                );

                /*
                    Verifica se o jogador
                    ainda está em alguma sala.
                */

                const rooms =
                    listRooms();

                for (const item of rooms) {

                    const room =
                        getRoom(item.code);

                    if (!room) {
                        continue;
                    }

                    const player =
                        room.players.find(
                            player =>
                                player.id ===
                                socket.id
                        );

                    if (!player) {
                        continue;
                    }

                    const updatedRoom =
                        leaveRoom(
                            socket.id,
                            item.code
                        );

                    if (updatedRoom) {

                        io.to(item.code).emit(
                            "room:update",
                            sanitizeRoom(
                                updatedRoom
                            )
                        );
                    }
                }

            }, RECONNECT_TIME);

        disconnectTimers.set(
            socket.id,
            timer
        );
    });
});

/*
============================================================
SANITIZAR SALA
============================================================
*/

function sanitizeRoom(room) {

    if (!room) {
        return null;
    }

    return {

        code: room.code,

        hostId: room.hostId,

        settings: room.settings,

        players:
            room.players.map(
                (player) => ({
                    id: player.id,
                    name: player.name,
                    color: player.color,
                    ready: player.ready,
                    money: player.money,
                    position: player.position,
                    bankrupt: player.bankrupt
                })
            ),

        state:
            room.state
                ? sanitizeGameState(
                    room.state
                )
                : null
    };
}

/*
============================================================
SANITIZAR ESTADO DO JOGO
============================================================
*/

function sanitizeGameState(state) {

    if (!state) {
        return null;
    }

    return {

        ...state,

        players:
            state.players.map(
                (player) => ({
                    ...player
                })
            )
    };
}

/*
============================================================
INICIAR SERVIDOR
============================================================
*/

server.listen(PORT, () => {

    console.log("");

    console.log(
        "=============================================="
    );

    console.log(
        "       BANCO IMOBILIARIO"
    );

    console.log(
        "       SERVIDOR MULTIPLAYER ONLINE"
    );

    console.log(
        "=============================================="
    );

    console.log("");

    console.log(
        `Servidor: http://localhost:${PORT}`
    );

    console.log(
        "Socket.IO: ATIVO"
    );

    console.log(
        "Salas multiplayer: ATIVAS"
    );

    console.log("");

    console.log(
        "=============================================="
    );

    console.log("");
});