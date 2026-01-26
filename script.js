// === Game Board module ===
const gameBoard = (() => {
    let board = Array(9).fill("");

    const getBoard = () => board;

    const setCell = (index, marker) => {
        if (board[index] === "") {
            board[index] = marker;
        }
    };

    const resetBoard = () => board.fill("");

    return { getBoard, setCell, resetBoard };
})();

// === Player factory ===
const Player = (name, marker) => {
    return {
        name,
        marker,
        score: 0,
    };
};

// === Game Controller module ===
const gameController = (() => {
    const player1 = Player("Player 1", "X");
    const player2 = Player("Player 2", "O");

    let startingPlayer = player1;
    let currentPlayer = startingPlayer;
    let gameOver = false;

    const winningLines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6],
    ];

    const setPlayerNames = (name1, name2) => {
        player1.name = name1;
        player2.name = name2;
    };

    const getCurrentPlayer = () => currentPlayer;

    const switchPlayer = () => {
        currentPlayer = currentPlayer === player1 ? player2 : player1;
    };

    const checkWin = () => {
        const board = gameBoard.getBoard();
        return winningLines.some(line =>
            line.every(index => board[index] === currentPlayer.marker)
        );
    };

    const isBoardFull = () => gameBoard.getBoard().every(cell => cell !== "");

    const playRound = (index) => {
        if (gameOver || gameBoard.getBoard()[index] !== "") {
            return { moveMade: false };
        }

        const marker = currentPlayer.marker;
        gameBoard.setCell(index, marker);

        if (checkWin()) {
            gameOver = true;
            currentPlayer.score += 1;
            
            return {
                moveMade: true,
                marker,
                winner: currentPlayer.name,
            };
        }

        if (isBoardFull()) {
            gameOver = true;

            return {
                moveMade: true,
                marker,
                tie: true,
            };
        }

        switchPlayer();
        
        return {
            moveMade: true,
            marker,
        };
    };

    const newRound = () => {
        gameBoard.resetBoard();
        startingPlayer = startingPlayer === player1 ? player2 : player1;
        currentPlayer = startingPlayer;
        gameOver = false;
    };

    const resetGame = () => {
        gameBoard.resetBoard();
        player1.name = "";
        player2.name = "";
        player1.score = 0;
        player2.score = 0;
        startingPlayer = player1;
        currentPlayer = startingPlayer;
        gameOver = false;
    };

    const getScores = () => {
        const scores = {};

        scores[player1.name || "Player 1"] = player1.score;
        scores[player2.name || "Player 2"] = player2.score;

        return scores;
    };

    return {
        setPlayerNames,
        getCurrentPlayer,
        playRound,
        newRound,
        resetGame,
        getScores,
    };
})();

// === Display Controller module ===
const displayController = (() => {
    const playerOneInput = document.getElementById("player-one");
    const playerTwoInput = document.getElementById("player-two");
    const startButton = document.getElementById("start");
    const newRoundButton = document.getElementById("new");
    const resetButton = document.getElementById("reset");
    const status = document.getElementById("status");
    const turnDisplay = document.getElementById("turn");
    const scoreDisplay = document.getElementById("score");
    const cells = Array.from(document.querySelectorAll(".cell"));

    const updateStatus = (text) => {
        status.textContent = text;
    };

    const updateTurn = () => {
        const playerName = gameController.getCurrentPlayer().name;
        turnDisplay.textContent = `${playerName}'s turn`;
    };

    const updateScores = () => {
        const scores = gameController.getScores();
        const displayText = Object.entries(scores)
            .map(([name, score]) => `${name}: ${score}`)
            .join(" | ");
        
        scoreDisplay.textContent = displayText;
    };

    const fillCell = (e) => {
        const index = cells.indexOf(e.currentTarget);
        const result = gameController.playRound(index);

        if (!result.moveMade) return;

        cells[index].textContent = result.marker;

        if (result.winner) {
            updateStatus(`${result.winner} wins!`);
            updateScores();
            newRoundButton.disabled = false;
        } else if (result.tie) {
            updateStatus("It's a tie!");
            newRoundButton.disabled = false;
        } else {
            updateTurn();
        }
    };

    startButton.addEventListener("click", () => {
        const name1 = playerOneInput.value.trim();
        const name2 = playerTwoInput.value.trim();

        if (!name1 || !name2) {
            alert("Please enter both player names!");
            return;
        }

        gameController.setPlayerNames(name1, name2);

        cells.forEach(cell => cell.addEventListener("click", fillCell));

        updateTurn();
        updateScores();

        startButton.disabled = true;
        resetButton.disabled = false;
    });

    newRoundButton.addEventListener("click", () => {
        gameController.newRound();

        cells.forEach(cell => cell.textContent = "");

        updateTurn();
        newRoundButton.disabled = true;
    });

    resetButton.addEventListener("click", () => {
        gameController.resetGame();

        cells.forEach(cell => {
            cell.textContent = "";
            cell.removeEventListener("click", fillCell);
        });

        playerOneInput.value = "";
        playerTwoInput.value = "";

        updateStatus("");
        turnDisplay.textContent = "";
        scoreDisplay.textContent = "";

        startButton.disabled = false;
        newRoundButton.disabled = true;
        resetButton.disabled = true;
    });
})();
