import {
    RECEIVE_AVAILABLE,
    ACCEPT_ADD,
    FAILED_ADD,
    CLEAR_ALERTS
} from '../../actions/AddPlayer';

export const initialState = {
    availablePlayers: [],
    addedPlayers: [],
    failedAdds: []
};

const removePlayer = (availablePlayers, playerId) => {

    const filteredPlayers = availablePlayers.filter((p) => p.id !== playerId);

    return filteredPlayers;
};

export default function addPlayer(state = initialState, action) {

    switch (action.type) {
        case RECEIVE_AVAILABLE:
            return {
                ...state,
                availablePlayers: action.availablePlayers
            };
        case ACCEPT_ADD:
            return {
                ...state,
                availablePlayers: removePlayer(state.availablePlayers, action.playerId),
                addedPlayers: [...state.addedPlayers, action.playerName]
            };
        case FAILED_ADD:
            return {
                ...state,
                failedAdds: [...state.failedAdds, action.playerName]
            };

        case CLEAR_ALERTS:
            return {
                ...state,
                addedPlayers: [],
                failedAdds: []
            };
        default:
            return state;
    }
}
