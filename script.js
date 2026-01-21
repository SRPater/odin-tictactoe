const gameBoard = (() => {
    let board = ["", "", "", "", "", "", "", "", ""];

    const getBoard = () => board;

    const setCell = (index, marker) => {
        if (board[index] === "") {
            board[index] = marker;
        }
    };

    const resetBoard = () => {
        board = ["", "", "", "", "", "", "", "", ""];
    };

    return { getBoard, setCell, resetBoard };
})();

const Player = (name, marker) => {
    return { name, marker };
};

const gameController = (() => {
    const player1 = Player("Player 1", "X");
    const player2 = Player("Player 2", "O");

    let currentPlayer = player1;
    let gameOver = false;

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
        const winningLines = [
            [0, 1, 2],
            [3, 4, 5],
            [6, 7, 8],
            [0, 3, 6],
            [1, 4, 7],
            [2, 5, 8],
            [0, 4, 8],
            [2, 4, 6]
        ];

        return winningLines.some(line => {
            return line.every(index => board[index] === currentPlayer.marker);
        });
    };

    const playRound = (index) => {
        if (gameOver || gameBoard.getBoard()[index] !== "") {
            return { moveMade: false };
        }

        const marker = currentPlayer.marker;
        gameBoard.setCell(index, marker);

        if (checkWin()) {
            gameOver = true;
            return { moveMade: true, marker, winner: currentPlayer.name };
        }

        if (gameBoard.getBoard().every(cell => cell !== "")) {
            gameOver = true;
            return { moveMade: true, marker, tie: true };
        }

        switchPlayer();
        return { moveMade: true, marker };
    };

    return { setPlayerNames, getCurrentPlayer, playRound };
})();

const displayController = (() => {
    // Get container
    const container = document.querySelector("#container");

    // Build input container
    const inputContainer = document.createElement("div");
    inputContainer.id = "input-container";

    const playerOneLabel = document.createElement("label");
    playerOneLabel.innerHTML = "Player One";
    playerOneLabel.for = "player-one";

    const playerOneInput = document.createElement("input");
    playerOneInput.type = "text";
    playerOneInput.id = "player-one";
    playerOneInput.name = "player-one";

    const playerTwoLabel = document.createElement("label");
    playerTwoLabel.innerHTML = "Player Two";
    playerTwoLabel.for = "player-two";

    const playerTwoInput = document.createElement("input");
    playerTwoInput.type = "text";
    playerTwoInput.id = "player-two";
    playerTwoInput.name = "player-two";

    const startButton = document.createElement("button");
    startButton.innerHTML = "Start Game";

    inputContainer.appendChild(playerOneLabel);
    inputContainer.appendChild(playerOneInput);
    inputContainer.appendChild(playerTwoLabel);
    inputContainer.appendChild(playerTwoInput);
    inputContainer.appendChild(startButton);

    // Build board
    const board = document.createElement("div");
    board.id = "board";

    for (let i = 0; i < 9; i++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.dataset.id = i;

        board.appendChild(cell);
    }

    // Add input container and board to container
    container.appendChild(inputContainer);
    container.appendChild(board);

    // Add event listeners
    startButton.addEventListener("click", () => {
        const playerOne = document.getElementById("player-one").value.trim();
        const playerTwo = document.getElementById("player-two").value.trim();

        if (playerOne === "" || playerTwo === "") {
            alert("Please enter both player names!");
            return;
        }

        gameController.setPlayerNames(playerOne, playerTwo);

        const cells = document.querySelectorAll(".cell");

        cells.forEach(cell => {
            cell.addEventListener("click", (e) => {
                const index = e.target.dataset.id;
                const result = gameController.playRound(index);

                if (result.moveMade) {
                    e.target.innerHTML = result.marker;

                    if (result.winner) {
                        console.log(`${result.winner} wins!`);
                    } else if (result.tie) {
                        console.log("It's a tie!");
                    }
                }
            });
        });

        startButton.disabled = true;
    });
})();
