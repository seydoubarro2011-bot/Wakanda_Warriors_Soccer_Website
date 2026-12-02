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

// Start server
app.listen(PORT, () => {
    console.log(`Wakanda Warriors server is running on port ${PORT}`);
});