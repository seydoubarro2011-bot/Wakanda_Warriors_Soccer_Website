/*
 * WAKANDA WARRIORS Soccer Team Website
 * Player Search and API Functionality
 */

document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("playerSearch");
    const playerList = document.getElementById("playerList");
    const noPlayersMessage = document.getElementById("noPlayers");

   
    // Display players from the Express API
    function loadPublicPlayers() {

        fetch("/api/players")
            .then(response => {
                if (!response.ok) {
                    throw new Error("Unable to retrieve players");
                }
                return response.json();
            })
            .then(players => {

                playerList.innerHTML = "";

                players.forEach(player => {

                    const card = document.createElement("article");
                    card.className = "player-card";

                    const name = document.createElement("h3");
                    const number = document.createElement("p");
                    const position = document.createElement("p");

                    name.textContent = player.name;
                    number.textContent = "Jersey: " + player.number;
                    position.textContent = "Position: " + player.position;

                    card.appendChild(name);
                    card.appendChild(number);
                    card.appendChild(position);

                    playerList.appendChild(card);
                });

                // Update search results after loading players
                if (searchInput) {
                    searchInput.dispatchEvent(new Event("input"));
                }
            })
            .catch(error => {
                console.error("Error loading players:", error);
                playerList.textContent =
                    "Unable to load players. Please try again later.";
            });
    }

    // Search players by name or position
    if (searchInput) {

        searchInput.addEventListener("input", function () {

            const playerCards =
                document.querySelectorAll(".player-card");

            const searchText =
                searchInput.value.trim().toLowerCase();

            let matchingPlayers = 0;

            playerCards.forEach(function (card) {

                const playerInformation =
                    card.textContent.toLowerCase();

                if (playerInformation.includes(searchText)) {
                    card.style.display = "";
                    matchingPlayers++;
                } else {
                    card.style.display = "none";
                }
            });

            if (noPlayersMessage) {
                noPlayersMessage.hidden = matchingPlayers !== 0;
            }
        });
    }

    // Load public players when the page opens
    if (playerList) {
        loadPublicPlayers();
    }


    // Get matches from the Express API
    fetch("/api/matches")
        .then(response => {
            if (!response.ok) {
                throw new Error("Unable to retrieve matches");
            }
            return response.json();
        })
        .then(matches => {

            const scheduleSection = document.getElementById("schedule");

            // Remove existing sample games
            const existingMatches = scheduleSection.querySelectorAll("article");
            existingMatches.forEach(match => match.remove());

            // Display matches from the API
            matches
                .filter(match => match.status === "Upcoming")
                .forEach(match => {

                    const article = document.createElement("article");

                    article.innerHTML = `
                        <h3>Wakanda Warriors Vs. ${match.opponent}</h3>
                        <p>Date: ${match.date}</p>
                        <p>Location: ${match.location}</p>
                    `;

                    scheduleSection.appendChild(article);
                });
        })
        .catch(error => {
            console.error("Error loading matches:", error);
        });
    // Display completed match results
    fetch("/api/matches")
        .then(response => {
            if (!response.ok) {
                throw new Error("Unable to retrieve match results");
            }
            return response.json();
        })
        .then(matches => {

            const resultsSection = document.getElementById("results");

            // Remove existing sample results
            const existingResults = resultsSection.querySelectorAll("article");
            existingResults.forEach(result => result.remove());

            // Display completed matches
            matches
                .filter(match => match.result)
                .forEach(match => {

                    const article = document.createElement("article");

                    article.innerHTML = `
                        <h3>Wakanda Warriors Vs. ${match.opponent}</h3>
                        <p>Score: ${match.score}</p>
                        <p>Result: ${match.result}</p>
                    `;

                    resultsSection.appendChild(article);
                });
        })
        .catch(error => {
            console.error("Error loading match results:", error);
        });
       
     
    // Administrator: Add a new player
    const playerForm = document.getElementById("playerForm");
    const adminPlayerList = document.getElementById("adminPlayerList");
    const adminMessage = document.getElementById("adminMessage");

    // Display players in the administrator section
  
    // Display players in the administrator section
    function loadAdminPlayers() {

        fetch("/api/players")
            .then(response => {
                if (!response.ok) {
                    throw new Error("Unable to load players");
                }
                return response.json();
            })
            .then(players => {

                adminPlayerList.innerHTML = "";

                players.forEach(player => {

                    const article = document.createElement("article");
                    const name = document.createElement("h4");
                    const details = document.createElement("p");
                    const editButton = document.createElement("button");
                    const deleteButton = document.createElement("button");

                    name.textContent = player.name;

                    details.textContent =
                        "Jersey: " + player.number +
                        " | Position: " + player.position;

                    editButton.textContent = "Edit";
                    deleteButton.textContent = "Delete";

                    // Edit player information
                    editButton.addEventListener("click", function () {

                        const updatedName = prompt("Enter player name:", player.name);

                        if (updatedName === null) return;

                        const updatedNumber = prompt("Enter jersey number:", player.number);

                        if (updatedNumber === null) return;

                        const updatedPosition = prompt("Enter player position:", player.position);

                        if (updatedPosition === null) return;

                        const updatedPlayer = {
                            name: updatedName.trim(),
                            number: Number(updatedNumber),
                            position: updatedPosition.trim()
                        };

                        if (!updatedPlayer.name ||
                            !updatedPlayer.position ||
                            updatedPlayer.number < 1 ||
                            !Number.isInteger(updatedPlayer.number)) {

                            adminMessage.textContent = "Please enter valid player information.";
                            return;
                        }

                        fetch("/api/players/" + player.id, {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify(updatedPlayer)
                        })
                            .then(response => {
                                if (!response.ok) {
                                    throw new Error("Unable to update player");
                                }
                                return response.json();
                            })
                            .then(() => {
                                adminMessage.textContent = "Player updated successfully.";
                                loadAdminPlayers();
                                loadPublicPlayers();
                            })
                            .catch(error => {
                                console.error("Error updating player:", error);
                                adminMessage.textContent = "Unable to update player.";
                            });
                    });

                    // Delete player
                    deleteButton.addEventListener("click", function () {

                        const confirmDelete = confirm(
                            "Are you sure you want to delete " + player.name + "?"
                        );

                        if (!confirmDelete) return;

                        fetch("/api/players/" + player.id, {
                            method: "DELETE"
                        })
                            .then(response => {
                                if (!response.ok) {
                                    throw new Error("Unable to delete player");
                                }
                                return response.json();
                            })
                            .then(() => {
                                adminMessage.textContent = "Player deleted successfully.";
                                loadAdminPlayers();
                                loadPublicPlayers();
                            })
                            .catch(error => {
                                console.error("Error deleting player:", error);
                                adminMessage.textContent = "Unable to delete player.";
                            });
                    });

                    article.appendChild(name);
                    article.appendChild(details);
                    article.appendChild(editButton);
                    article.appendChild(deleteButton);

                    adminPlayerList.appendChild(article);
                });
            })
            .catch(error => {
                console.error("Error loading administrator players:", error);
                adminMessage.textContent = "Unable to load players.";
            });
    }


    // Load players when the page opens
    if (playerForm && adminPlayerList) {
        loadAdminPlayers();
    }

    // Add a player when the form is submitted
    if (playerForm) {

        playerForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const newPlayer = {
                name: document.getElementById("playerName").value,
                number: Number(document.getElementById("playerNumber").value),
                position: document.getElementById("playerPosition").value
            };

            fetch("/api/players", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(newPlayer)
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Unable to add player");
                    }
                    return response.json();
                })
                .then(player => {

                    adminMessage.textContent =
                        player.name + " was added successfully.";

                    playerForm.reset();
                    loadAdminPlayers();
                    loadPublicPlayers();
                })
                .catch(error => {
                    console.error("Error adding player:", error);
                    adminMessage.textContent =
                        "Unable to add player. Please try again.";
                });
        });
    }

});