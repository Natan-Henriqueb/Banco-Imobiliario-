"use strict";

const {
    properties,
    getProperty,
    getPropertyOwner
} = require("./board");

const {
    rollDice
} = require("./dice");

const {
    addMoney,
    removeMoney,
    transferMoney
} = require("./economy");

const {
    drawChanceCard,
    drawCommunityCard
} = require("./cards");

const {
    sendToJail
} = require("./jail");

const {
    buyProperty,
    calculateRent
} = require("./properties");

const {
    checkBankruptcy
} = require("./bankruptcy");


/* =========================================================
   CRIAR ESTADO DA PARTIDA
========================================================= */

function createGameState(
    players,
    settings
) {

    return {

        started: true,

        finished: false,

        winner: null,

        phase: "roll",

        turnIndex: 0,

        turnNumber: 1,

        lastRoll: null,

        currentCard: null,

        lastEvent: null,

        /*
         * Indica se o dado está sendo processado.
         */
        rolling: false,

        log: [
            "A partida começou!"
        ],

        properties,

        players: players.map(
            player => ({

                ...player,

                money:
                    settings.startingMoney,

                position: 0,

                properties: [],

                houses: {},

                hotels: {},

                bankrupt: false,

                inJail: false,

                jailTurns: 0,

                doublesCount: 0

            })
        )

    };

}


/* =========================================================
   JOGADOR ATUAL
========================================================= */

function getCurrentPlayer(
    state
) {

    return state.players[
        state.turnIndex
    ];

}


/* =========================================================
   ADICIONAR LOG
========================================================= */

function addLog(
    state,
    message
) {

    state.log.unshift(
        message
    );

    if (
        state.log.length > 50
    ) {

        state.log =
            state.log.slice(
                0,
                50
            );

    }

}


/* =========================================================
   PRÓXIMO TURNO
========================================================= */

function nextTurn(
    state
) {

    let attempts = 0;

    do {

        state.turnIndex =
            (
                state.turnIndex + 1
            ) %
            state.players.length;

        attempts++;

    } while (
        state.players[
            state.turnIndex
        ].bankrupt &&
        attempts <
        state.players.length + 1
    );

    state.turnNumber++;

    state.phase =
        "roll";

    state.lastRoll =
        null;

    state.currentCard =
        null;

    state.rolling =
        false;

    const player =
        getCurrentPlayer(
            state
        );

    if (player) {

        if (
            !player.statistics
        ) {

            player.statistics = {};

        }

        if (
            typeof player.statistics.turns !==
            "number"
        ) {

            player.statistics.turns = 0;

        }

        player.statistics.turns++;

    }

}


/* =========================================================
   MOVIMENTAR JOGADOR
========================================================= */

function movePlayer(
    state,
    player,
    spaces
) {

    const oldPosition =
        player.position;

    const newPosition =
        (
            oldPosition +
            spaces
        ) % 40;

    /*
     * Passou pelo início.
     */
    if (
        oldPosition + spaces >=
        40
    ) {

        addMoney(
            player,
            200
        );

        addLog(
            state,
            `${player.name} passou pelo INÍCIO e recebeu $200.`
        );

    }

    player.position =
        newPosition;

}


/* =========================================================
   EXECUTAR CARTA
========================================================= */

function executeCard(
    state,
    player,
    card
) {

    state.currentCard =
        card;

    if (
        card.type === "money"
    ) {

        if (
            card.value >= 0
        ) {

            addMoney(
                player,
                card.value
            );

        } else {

            removeMoney(
                player,
                Math.abs(
                    card.value
                )
            );

        }

    }

    if (
        card.type === "move"
    ) {

        movePlayer(
            state,
            player,
            card.value
        );

    }

    if (
        card.type === "goto"
    ) {

        if (
            player.position !==
            card.value
        ) {

            addMoney(
                player,
                200
            );

        }

        player.position =
            card.value;

    }

    if (
        card.type === "jail"
    ) {

        sendToJail(
            player
        );

    }

}


/* =========================================================
   RESOLVER CASA DE DESTINO
========================================================= */

function resolveLanding(
    state,
    player,
    diceTotal
) {

    const property =
        getProperty(
            player.position
        );

    /*
     * Casa sem ação especial.
     */
    if (!property) {

        state.phase =
            "end";

        return;

    }


    switch (
        property.type
    ) {

        /* =================================================
           PROPRIEDADE / FERROVIA / COMPANHIA
        ================================================= */

        case "property":
        case "railroad":
        case "utility": {

            const owner =
                getPropertyOwner(
                    state.players,
                    property.id
                );

            /*
             * Sem proprietário.
             */
            if (!owner) {

                if (
                    player.money >=
                    property.price
                ) {

                    state.phase =
                        "buy";

                } else {

                    state.phase =
                        "auction";

                }

                return;

            }

            /*
             * Propriedade do próprio jogador.
             */
            if (
                owner.id ===
                player.id
            ) {

                state.phase =
                    "end";

                return;

            }

            /*
             * Calcula e paga aluguel.
             */
            const rent =
                calculateRent(
                    property,
                    owner,
                    diceTotal
                );

            transferMoney(
                player,
                owner,
                rent
            );

            if (
                !player.statistics
            ) {

                player.statistics = {};

            }

            if (
                !owner.statistics
            ) {

                owner.statistics = {};

            }

            if (
                typeof player.statistics.rentPaid !==
                "number"
            ) {

                player.statistics.rentPaid = 0;

            }

            if (
                typeof owner.statistics.rentReceived !==
                "number"
            ) {

                owner.statistics.rentReceived = 0;

            }

            player.statistics.rentPaid +=
                rent;

            owner.statistics.rentReceived +=
                rent;

            addLog(
                state,
                `${player.name} pagou $${rent} de aluguel para ${owner.name}.`
            );

            checkBankruptcy(
                player
            );

            state.phase =
                "end";

            return;

        }


        /* =================================================
           IMPOSTO
        ================================================= */

        case "tax": {

            removeMoney(
                player,
                property.amount
            );

            addLog(
                state,
                `${player.name} pagou $${property.amount} de imposto.`
            );

            checkBankruptcy(
                player
            );

            state.phase =
                "end";

            return;

        }


        /* =================================================
           CHANCE
        ================================================= */

        case "chance": {

            const card =
                drawChanceCard();

            executeCard(
                state,
                player,
                card
            );

            addLog(
                state,
                `${player.name} recebeu a carta "${card.title}".`
            );

            state.phase =
                "end";

            return;

        }


        /* =================================================
           COMUNIDADE
        ================================================= */

        case "community": {

            const card =
                drawCommunityCard();

            executeCard(
                state,
                player,
                card
            );

            addLog(
                state,
                `${player.name} recebeu a carta "${card.title}".`
            );

            state.phase =
                "end";

            return;

        }


        /* =================================================
           VÁ PARA A PRISÃO
        ================================================= */

        case "go-to-jail": {

            sendToJail(
                player
            );

            addLog(
                state,
                `${player.name} foi enviado para a prisão.`
            );

            state.phase =
                "end";

            return;

        }


        /* =================================================
           OUTRAS CASAS
        ================================================= */

        default:

            state.phase =
                "end";

    }

}


/* =========================================================
   VERIFICAR VITÓRIA
========================================================= */

function checkVictory(
    state
) {

    const alive =
        state.players.filter(
            player =>
                !player.bankrupt
        );

    if (
        alive.length === 1
    ) {

        state.finished =
            true;

        state.winner =
            alive[0].id;

        state.phase =
            "finished";

        state.rolling =
            false;

        addLog(
            state,
            `${alive[0].name} venceu a partida!`
        );

        return true;

    }

    return false;

}


/* =========================================================
   JOGAR OS DADOS
========================================================= */

function performRoll(
    state,
    player
) {

    if (
        state.phase !==
        "roll"
    ) {

        throw new Error(
            "Não é possível jogar os dados agora."
        );

    }

    /*
     * Começa o processamento do dado.
     */
    state.rolling =
        true;

    /*
     * Gera os dados no servidor.
     */
    const result =
        rollDice();

    /*
     * Guarda o resultado real.
     */
    state.lastRoll =
        result;

    /*
     * Controle das duplas.
     */
    if (
        !player.doublesCount
    ) {

        player.doublesCount =
            0;

    }

    player.doublesCount =
        result.doubles
            ? player.doublesCount + 1
            : 0;


    /* =================================================
       TRÊS DUPLAS
    ================================================= */

    if (
        result.doubles &&
        player.doublesCount >= 3
    ) {

        sendToJail(
            player
        );

        player.doublesCount =
            0;

        addLog(
            state,
            `${player.name} tirou três duplas e foi para a prisão.`
        );

        state.phase =
            "end";

        state.rolling =
            false;

        return;

    }


    /* =================================================
       MOVIMENTO
    ================================================= */

    movePlayer(
        state,
        player,
        result.total
    );


    addLog(
        state,
        `${player.name} tirou ${result.first} + ${result.second}.`
    );


    /* =================================================
       RESOLVE A CASA
    ================================================= */

    resolveLanding(
        state,
        player,
        result.total
    );

    /*
     * O resultado já foi processado.
     * O frontend fará a animação visual
     * da peça casa por casa.
     */
    state.rolling =
        false;

}


/* =========================================================
   COMPRAR PROPRIEDADE
========================================================= */

function performBuy(
    state,
    player
) {

    if (
        state.phase !==
        "buy"
    ) {

        throw new Error(
            "Nenhuma propriedade disponível para compra."
        );

    }

    const property =
        getProperty(
            player.position
        );

    if (!property) {

        throw new Error(
            "Propriedade inválida."
        );

    }

    /*
     * IMPORTANTE:
     *
     * properties.js possui:
     *
     * buyProperty(player, propertyId)
     *
     * Portanto não passamos o state.
     */
    const boughtProperty =
        buyProperty(
            player,
            property.id
        );

    addLog(
        state,
        `${player.name} comprou ${boughtProperty.name} por $${boughtProperty.price}.`
    );

    state.phase =
        "end";

}


/* =========================================================
   RECUSAR COMPRA
========================================================= */

function performSkipBuy(
    state
) {

    if (
        state.phase !==
        "buy"
    ) {

        throw new Error(
            "Não existe compra para recusar."
        );

    }

    state.phase =
        "end";

}


/* =========================================================
   FINALIZAR TURNO
========================================================= */

function performEndTurn(
    state,
    player
) {

    if (
        state.phase !== "end" &&
        state.phase !== "roll-again"
    ) {

        throw new Error(
            "O turno ainda não pode ser finalizado."
        );

    }


    /*
     * Se já estava em roll-again,
     * libera o novo lançamento.
     */
    if (
        state.phase ===
        "roll-again"
    ) {

        state.phase =
            "roll";

        state.rolling =
            false;

        return;

    }


    /*
     * Tirou dupla:
     * pode jogar novamente.
     */
    if (
        state.lastRoll?.doubles
    ) {

        state.phase =
            "roll-again";

        return;

    }


    /*
     * Zera a contagem de duplas
     * antes de passar a vez.
     */
    player.doublesCount =
        0;


    /*
     * Próximo jogador.
     */
    nextTurn(
        state
    );

}


/* =========================================================
   PROCESSAR AÇÃO
========================================================= */

function handleAction(
    state,
    playerId,
    action,
    payload = {}
) {

    /*
     * Identifica o jogador da vez
     * diretamente no servidor.
     */
    const player =
        getCurrentPlayer(
            state
        );

    if (!player) {

        throw new Error(
            "Jogador atual não encontrado."
        );

    }


    /*
     * Impede outro jogador de executar
     * a ação.
     */
    if (
        player.id !==
        playerId
    ) {

        throw new Error(
            "Não é a vez deste jogador."
        );

    }


    /*
     * Partida encerrada.
     */
    if (
        state.finished
    ) {

        throw new Error(
            "A partida terminou."
        );

    }


    switch (
        action
    ) {

        case "roll":

            performRoll(
                state,
                player
            );

            break;


        case "buy":

            performBuy(
                state,
                player
            );

            break;


        case "skip-buy":

            performSkipBuy(
                state
            );

            break;


        case "end-turn":

            performEndTurn(
                state,
                player
            );

            break;


        default:

            throw new Error(
                `Ação desconhecida: ${action}`
            );

    }


    /*
     * Verifica vitória depois de qualquer ação.
     */
    checkVictory(
        state
    );

    return state;

}


/* =========================================================
   EXPORTAÇÕES
========================================================= */

module.exports = {

    createGameState,

    handleAction,

    getCurrentPlayer

};