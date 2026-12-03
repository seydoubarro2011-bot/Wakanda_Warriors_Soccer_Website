const express = require('express');
const path = require('path');

const app = express();

const PORT = 3000;

// Middleware
app.use(express.json());

// Serve the existing website
app.use(express.static(path.join(__dirname, '..')));

// Home route
app.get('/', (req, res) => {
    res.send('Welcome to the Wakanda Warriors Soccer Website API!');
});

// Sample players
const players = [
    {
        id: 1,
        name: 'Seydou Barro',
        number: 10,
        position: 'Forward'
    },
    {
        id: 2,
        name: 'Dioum',
        number: 7,
        position: 'Midfielder'
    },
    {
        id: 3,
        name: 'Player Three',
        number: 4,
        position: 'Defender'
    },
    {
        id: 4,
        name: 'Natama',
        number: 1,
        position: 'Goalkeeper'
    }
];
// Sample matches
const matches = [
    {
        id: 1,
        opponent: 'Team A',
        date: '2026-11-15',
        location: 'Crosskey Village Park',
        status: 'Upcoming'
    },
    {
        id: 2,
        opponent: 'Team B',
        date: '2026-11-22',
        location: 'Crosskey Village Park',
        status: 'Upcoming'
    },
    {
        id: 3,
        opponent: 'Team C',
        score: '3-1',
        result: 'Win'
    },
    {
        id: 4,
        opponent: 'Team D',
        score: '2-2',
        result: 'Draw'
    }
];

// Get all players
app.get('/api/players', (req, res) => {
    res.json(players);
});

// Get all matches
app.get('/api/matches', (req, res) => {
    res.json(matches);
});
// Add a new player
app.post('/api/players', (req, res) => {
    const newPlayer = {
        id: players.length + 1,
        name: req.body.name,
        number: req.body.number,
        position: req.body.position
    };

    players.push(newPlayer);

    res.status(201).json(newPlayer);
});
// Update an existing player
app.put('/api/players/:id', (req, res) => {
    const playerId = parseInt(req.params.id);

    const player = players.find(p => p.id === playerId);

    if (!player) {
        return res.status(404).json({
            message: 'Player not found'
        });
    }

    player.name = req.body.name;
    player.number = req.body.number;
    player.position = req.body.position;

    res.json(player);
});

// Delete a player
app.delete('/api/players/:id', (req, res) => {
    const playerId = parseInt(req.params.id);

    const playerIndex = players.findIndex(p => p.id === playerId);

    if (playerIndex === -1) {
        return res.status(404).json({
            message: 'Player not found'
        });
    }

    const deletedPlayer = players.splice(playerIndex, 1);

    res.json({
        message: 'Player deleted successfully',
        player: deletedPlayer[0]
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Wakanda Warriors server is running on port ${PORT}`);
});