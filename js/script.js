/*
 * WAKANDA WARRIORS Soccer Team Website
 * Player Search and API Functionality
 */

document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("playerSearch");
    const playerList = document.getElementById("playerList");
    const noPlayersMessage = document.getElementById("noPlayers");

    // Get players from the Express API
    fetch("http://localhost:3000/api/players")
        .then(response => {
            if (!response.ok) {
                throw new Error("Unable to retrieve players");
            }
            return response.json();
        })
        .then(players => {

            // Display players from the API
            playerList.innerHTML = "";

            players.forEach(player => {

                const card = document.createElement("article");
                card.className = "player-card";

                card.innerHTML = `
                    <h3>${player.name}</h3>
                    <p>Jersey: ${player.number}</p>
                    <p>Position: ${player.position}</p>
                `;

                playerList.appendChild(card);
            });

            // Enable player search
            searchPlayers();

        })
        .catch(error => {
            console.error("Error:", error);
            playerList.textContent = "Unable to load players. Please try again later.";
        });

    // Search players by name or position
    function searchPlayers() {

        const playerCards = document.querySelectorAll(".player-card");

        if (!searchInput || !noPlayersMessage) {
            return;
        }

        searchInput.addEventListener("input", function () {

            const searchText = searchInput.value.trim().toLowerCase();
            let matchingPlayers = 0;

            playerCards.forEach(function (card) {

                const playerInformation = card.textContent.toLowerCase();

                if (playerInformation.includes(searchText)) {
                    card.style.display = "";
                    matchingPlayers++;
                } else {
                    card.style.display = "none";
                }
            });

            noPlayersMessage.hidden = matchingPlayers !== 0;
        });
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

});