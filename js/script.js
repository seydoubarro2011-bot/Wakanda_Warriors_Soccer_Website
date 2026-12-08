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
 
    // Load and display public match schedule and results
function loadPublicMatches() {
    fetch("/api/matches")
        .then(response => {
            if (!response.ok) {
                throw new Error("Unable to retrieve matches.");
            }
            return response.json();
        })
        .then(matches => {
            const scheduleSection = document.getElementById("schedule");
            const resultsSection = document.getElementById("results");

            // Clear existing match information
            scheduleSection.querySelectorAll("article").forEach(article => article.remove());
            resultsSection.querySelectorAll("article").forEach(article => article.remove());

            // Display upcoming matches
            matches
                .filter(match => match.status === "Upcoming")
                .forEach(match => {
                    const article = document.createElement("article");
                    const title = document.createElement("h3");
                    const date = document.createElement("p");
                    const location = document.createElement("p");

                    title.textContent = "Wakanda Warriors vs. " + match.opponent;
                    date.textContent = "Date: " + (match.date || "To be announced");
                    location.textContent = "Location: " + (match.location || "To be announced");

                    article.appendChild(title);
                    article.appendChild(date);
                    article.appendChild(location);
                    scheduleSection.appendChild(article);
                });

            // Display completed match results
            matches
                .filter(match => match.status === "Completed")
                .forEach(match => {
                    const article = document.createElement("article");
                    const title = document.createElement("h3");
                    const score = document.createElement("p");
                    const result = document.createElement("p");

                    title.textContent = "Wakanda Warriors vs. " + match.opponent;
                    score.textContent =
                        "Score: " + match.warriorsScore + " - " + match.opponentScore;
                    result.textContent = "Result: " + (match.result || "Completed");

                    article.appendChild(title);
                    article.appendChild(score);
                    article.appendChild(result);
                    resultsSection.appendChild(article);
                });
        })
        .catch(error => {
            console.error("Error loading public matches:", error);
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


   // Load public match schedule and results
      loadPublicMatches();  
     
    // Administrator: Add a new player
    
    // Administrator login and player management
    const adminLoginForm = document.getElementById("adminLoginForm");
    const adminLoginArea = document.getElementById("adminLoginArea");
    const adminControls = document.getElementById("adminControls");
    const loginMessage = document.getElementById("loginMessage");
    const logoutButton = document.getElementById("adminLogoutButton");

    const playerForm = document.getElementById("playerForm");
    const adminPlayerList = document.getElementById("adminPlayerList");
    const adminMessage = document.getElementById("adminMessage");

// Administrator: Match management
const matchForm = document.getElementById("matchForm");
const adminMatchList = document.getElementById("adminMatchList");
const adminMatchMessage = document.getElementById("adminMatchMessage");

const matchOpponent = document.getElementById("matchOpponent");
const matchDate = document.getElementById("matchDate");
const matchLocation = document.getElementById("matchLocation");
const matchStatus = document.getElementById("matchStatus");
const warriorsScore = document.getElementById("warriorsScore");
const opponentScore = document.getElementById("opponentScore");

    // Check administrator login status
    function checkAdminSession() {
        fetch("/api/session")
            .then(response => {
                if (!response.ok) {
                    throw new Error("Unable to check login status.");
                }
                return response.json();
            })
            .then(data => {
                if (data.isAdmin) {
                    adminLoginArea.hidden = true;
                    adminControls.hidden = false;
                    loadAdminPlayers();
                    loadAdminMatches();
                } else {
                    adminLoginArea.hidden = false;
                    adminControls.hidden = true;
                }
            })
            .catch(error => {
                console.error("Session check error:", error);
                loginMessage.textContent = "Unable to check administrator login.";
            });
    }

    // Administrator login
    if (adminLoginForm) {
        adminLoginForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const username = document.getElementById("adminUsername").value;
            const password = document.getElementById("adminPassword").value;

            fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            })
                .then(async response => {
                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Login failed.");
                    }

                    return data;
                })
                .then(data => {
                    loginMessage.textContent = data.message;
                    adminLoginForm.reset();

                    adminLoginArea.hidden = true;
                    adminControls.hidden = false;

                    loadAdminPlayers();
                    loadAdminMatches();
                })
                .catch(error => {
                    loginMessage.textContent = error.message;
                });
        });
    }

    // Administrator logout
    if (logoutButton) {
        logoutButton.addEventListener("click", function() {
            fetch("/api/logout", {
                method: "POST",
                credentials: "same-origin"
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Unable to log out.");
                    }

                    return response.json();
                })
                .then(data => {
                    adminControls.hidden = true;
                    adminLoginArea.hidden = false;
                    adminPlayerList.innerHTML = "";
                    loginMessage.textContent = data.message;
                    adminMessage.textContent = "";
                })
                .catch(error => {
                    adminMessage.textContent = error.message;
                });
        });
    }

    // Display players in the administrator section
    function loadAdminPlayers() {
        fetch("/api/players")
            .then(response => {
                if (!response.ok) {
                    throw new Error("Unable to load players.");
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

                    editButton.addEventListener("click", function() {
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
                            adminMessage.textContent =
                                "Please enter valid player information.";
                            return;
                        }

                        fetch("/api/players/" + player.id, {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            credentials: "same-origin",
                            body: JSON.stringify(updatedPlayer)
                        })
                            .then(response => {
                                if (!response.ok) {
                                    throw new Error("Unable to update player.");
                                }
                                return response.json();
                            })
                            .then(() => {
                                adminMessage.textContent =
                                    "Player updated successfully.";
                                loadAdminPlayers();
                                loadPublicPlayers();
                            })
                            .catch(error => {
                                adminMessage.textContent = error.message;
                            });
                    });

                    deleteButton.addEventListener("click", function() {
                        const confirmDelete = confirm(
                            "Are you sure you want to delete " + player.name + "?"
                        );

                        if (!confirmDelete) return;

                        fetch("/api/players/" + player.id, {
                            method: "DELETE",
                            credentials: "same-origin"
                        })
                            .then(response => {
                                if (!response.ok) {
                                    throw new Error("Unable to delete player.");
                                }
                                return response.json();
                            })
                            .then(() => {
                                adminMessage.textContent =
                                    "Player deleted successfully.";
                                loadAdminPlayers();
                                loadPublicPlayers();
                            })
                            .catch(error => {
                                adminMessage.textContent = error.message;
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
                adminMessage.textContent = error.message;
            });
    }
    
    // Display matches in the administrator section
function loadAdminMatches() {
    fetch("/api/matches")
        .then(response => {
            if (!response.ok) {
                throw new Error("Unable to load matches.");
            }
            return response.json();
        })
        .then(matches => {
            adminMatchList.innerHTML = "";

            matches.forEach(match => {
                const article = document.createElement("article");
                const title = document.createElement("h4");
                const details = document.createElement("p");
                const editButton = document.createElement("button");
                const deleteButton = document.createElement("button");

                title.textContent = "Wakanda Warriors vs. " + match.opponent;

                details.textContent =
                    "Date: " + (match.date || "Not announced") +
                    " | Location: " + (match.location || "Not announced") +
                    " | Status: " + match.status +
                    (match.status === "Completed"
                        ? " | Score: " + match.warriorsScore +
                          " - " + match.opponentScore
                        : "");

                editButton.type = "button";
                editButton.textContent = "Edit";

                deleteButton.type = "button";
                deleteButton.textContent = "Delete";

                editButton.addEventListener("click", function() {
                    matchOpponent.value = match.opponent;
                    matchDate.value = match.date || "";
                    matchLocation.value = match.location || "";
                    matchStatus.value = match.status;

                    warriorsScore.value =
                        match.warriorsScore ?? "";

                    opponentScore.value =
                        match.opponentScore ?? "";

                    matchForm.dataset.matchId = match.id;
                    adminMatchMessage.textContent =
                        "Editing match. Update the information and select Save Match.";
                });

                deleteButton.addEventListener("click", function() {
                    if (!confirm("Are you sure you want to delete this match?")) {
                        return;
                    }

                    fetch("/api/matches/" + match.id, {
                        method: "DELETE",
                        credentials: "same-origin"
                    })
                        .then(response => {
                            if (!response.ok) {
                                throw new Error("Unable to delete match.");
                            }
                            return response.json();
                        })
                        .then(() => {
                            adminMatchMessage.textContent =
                                "Match deleted successfully.";
                            loadAdminMatches();
                            loadPublicMatches();
                        })
                        .catch(error => {
                            adminMatchMessage.textContent = error.message;
                        });
                });

                article.appendChild(title);
                article.appendChild(details);
                article.appendChild(editButton);
                article.appendChild(deleteButton);

                adminMatchList.appendChild(article);
            });
        })
        .catch(error => {
            console.error("Error loading administrator matches:", error);
            adminMatchMessage.textContent = error.message;
        });
}
    // Add or update a match when the administrator submits the form
if (matchForm) {
    matchForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const matchId = matchForm.dataset.matchId;

        const matchData = {
            opponent: matchOpponent.value.trim(),
            date: matchDate.value,
            location: matchLocation.value.trim(),
            status: matchStatus.value,
            warriorsScore: matchStatus.value === "Completed"
                ? Number(warriorsScore.value)
                : null,
            opponentScore: matchStatus.value === "Completed"
                ? Number(opponentScore.value)
                : null
        };

        if (matchData.status === "Completed" &&
            (warriorsScore.value === "" || opponentScore.value === "")) {
            adminMatchMessage.textContent =
                "Enter both scores for a completed match.";
            return;
        }

        const url = matchId
            ? "/api/matches/" + matchId
            : "/api/matches";

        const method = matchId ? "PUT" : "POST";

        fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify(matchData)
        })
            .then(async response => {
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to save match.");
                }

                return data;
            })
            .then(() => {
                adminMatchMessage.textContent = matchId
                    ? "Match updated successfully."
                    : "Match added successfully.";

                matchForm.reset();
                delete matchForm.dataset.matchId;

                loadAdminMatches();
                loadPublicMatches();
            })
            .catch(error => {
                adminMatchMessage.textContent = error.message;
            });
    });
}
    // Add a player when the administrator submits the form
    if (playerForm) {
        playerForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const newPlayer = {
                name: document.getElementById("playerName").value.trim(),
                number: Number(document.getElementById("playerNumber").value),
                position: document.getElementById("playerPosition").value.trim()
            };

            fetch("/api/players", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify(newPlayer)
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Unable to add player.");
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
                    adminMessage.textContent = error.message;
                });
        });
    }

    // Check login status when the page opens
    if (adminLoginForm) {
        checkAdminSession();
    }

});