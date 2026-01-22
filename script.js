// === Game Board module ===
// Encapsulates the internal board array and provides methods to get the
// current board, set a cell, and reset the board.
const gameBoard = (() => {
    let board = ["", "", "", "", "", "", "", "", ""];

    // --- Returns the current board ---
    const getBoard = () => board;

    // --- Sets a cell if empty ---
    const setCell = (index, marker) => {
        if (board[index] === "") {
            board[index] = marker;
        }
    };

    // --- Clears the entire board ---
    const resetBoard = () => board.fill("");

    return { getBoard, setCell, resetBoard };
})();

// === Player Factory ===
// Creates a player object with a name and a marker
const Player = (name, marker) => {
    return { name, marker };
};


// === Game Controller module ===
// Manages game logic, including players, turns, win/tie checks, starting new
// rounds, and resetting the game.
const gameController = (() => {
    // --- Player objects ---
    const player1 = Player("Player 1", "X");
    const player2 = Player("Player 2", "O");

    // --- Game state ---
    let startingPlayer = player1;       // Tracks who starts each new round
    let currentPlayer = startingPlayer; // Whose turn it is currently
    let gameOver = false;               // True if the round is finished

    // --- Winning combinations ---
    const winningLines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    // --- Sets the player names ---
    const setPlayerNames = (name1, name2) => {
        player1.name = name1;
        player2.name = name2;
    };

    // --- Returns the current player ---
    const getCurrentPlayer = () => currentPlayer;

    // --- Switches to the other player ---
    const switchPlayer = () => {
        currentPlayer = currentPlayer === player1 ? player2 : player1;
    };

    // --- Checks if the current player has won ---
    const checkWin = () => {
        const board = gameBoard.getBoard();
        
        return winningLines.some(line =>
            line.every(index => board[index] === currentPlayer.marker)
        );
    };

    // --- Checks if the board is full (tie) ---
    const isBoardFull = () => gameBoard.getBoard().every(cell => cell !== "");

    // --- Plays a single round ---
    // Returns an object describing the move and outcome
    const playRound = (index) => {
        // Ignore clicks if the game is over or the cell is already filled
        if (gameOver || gameBoard.getBoard()[index] !== "") {
            return { moveMade: false };
        }

        const marker = currentPlayer.marker;
        gameBoard.setCell(index, marker);

        // Check for a win
        if (checkWin()) {
            gameOver = true;
            return { moveMade: true, marker, winner: currentPlayer.name };
        }

        // Check for a tie
        if (isBoardFull()) {
            gameOver = true;
            return { moveMade: true, marker, tie: true };
        }

        // Switch player for the next turn
        switchPlayer();

        return { moveMade: true, marker };
    };

    // ---Starts a new round ---
    // Clears the board, toggles starting player, resets gameOver
    const newRound = () => {
        gameBoard.resetBoard();
        startingPlayer = startingPlayer === player1 ? player2 : player1;
        currentPlayer = startingPlayer;
        gameOver = false;
    };

    // --- Resets the entire game ---
    // Clears board, resets player names, starting player
    const resetGame = () => {
        gameBoard.resetBoard();
        player1.name = "";
        player2.name = "";
        startingPlayer = player1;
        currentPlayer = startingPlayer;
        gameOver = false;
    };

    return { setPlayerNames, getCurrentPlayer, playRound, newRound, resetGame };
})();

// === Display Controller module ===
// Manages DOM interactions, user input, and rendering
const displayController = (() => {
    // --- DOM elements ---
    const playerOneInput = document.getElementById("player-one");
    const playerTwoInput = document.getElementById("player-two");
    const startButton = document.getElementById("start");
    const newRoundButton = document.getElementById("new");
    const resetButton = document.getElementById("reset");
    const cells = Array.from(document.querySelectorAll(".cell"));

    // --- Reusable cell click handler
    // Uses the cell's position in the cells array to determine index
    const fillCell = (e) => {
        const index = cells.indexOf(e.currentTarget);
        const result = gameController.playRound(index);

        // Update cell content if a move was made
        if (result.moveMade) {
            cells[index].textContent = result.marker;
        }

        // Log winner or tie
        if (result.winner) {
            console.log(`${result.winner} wins!`);
        } else if (result.tie) {
            console.log("It's a tie!");
        }

        // Enable New Round button if the round ended
        if (result.winner || result.tie) {
            newRoundButton.disabled = false;
        }
    };

    // --- Start Game button handler ---
    startButton.addEventListener("click", () => {
        const name1 = playerOneInput.value.trim();
        const name2 = playerTwoInput.value.trim();

        // Validate input
        if (!name1 || !name2) {
            alert("Please enter both player names!");
            return;
        }

        // Set player names in the game controller
        gameController.setPlayerNames(name1, name2);

        // Add click listener to each cell
        cells.forEach(cell => cell.addEventListener("click", fillCell));

        // Update button states
        startButton.disabled = true;
        resetButton.disabled = false;
    });

    // --- New Round button handler ---
    newRoundButton.addEventListener("click", () => {
        // Start a new round in game controller
        gameController.newRound();

        // Clear board UI
        cells.forEach(cell => {
            cell.textContent = "";
        });

        // Update button state
        newRoundButton.disabled = true;
    });

    // --- Reset Game button handler
    resetButton.addEventListener("click", () => {
        // Reset the entire game in game controller
        gameController.resetGame();

        // Clear board UI and remove cell listeners
        cells.forEach(cell => {
            cell.textContent = "";
            cell.removeEventListener("click", fillCell);
        });

        // Clear input fields
        playerOneInput.value = "";
        playerTwoInput.value = "";

        // Reset button states
        startButton.disabled = false;
        newRoundButton.disabled = true;
        resetButton.disabled = true;
    });
})();
