require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET ||
    !process.env.ADMIN_USERNAME ||
    !process.env.ADMIN_PASSWORD_HASH) {
    throw new Error('Missing required environment settings.');
}
// Middleware
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 30 * 60 * 1000
    }
}));

// Check whether the user is an authenticated administrator
function requireAdmin(req, res, next) {
    if (!req.session || !req.session.isAdmin) {
        return res.status(401).json({
            message: 'Administrator login required.'
        });
    }

    next();
}

// Administrator login
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    if (typeof username !== 'string' ||
        typeof password !== 'string' ||
        !username.trim() ||
        !password) {
        return res.status(400).json({
            message: 'Username and password are required.'
        });
    }

    const usernameIsValid =
        username === process.env.ADMIN_USERNAME;

    const passwordIsValid =
        await bcrypt.compare(
            password,
            process.env.ADMIN_PASSWORD_HASH
        );

    if (!usernameIsValid || !passwordIsValid) {
        return res.status(401).json({
            message: 'Invalid username or password.'
        });
    }

    req.session.regenerate((error) => {
        if (error) {
            return res.status(500).json({
                message: 'Unable to create login session.'
            });
        }

        req.session.isAdmin = true;

        req.session.save((error) => {
            if (error) {
                return res.status(500).json({
                    message: 'Unable to save login session.'
                });
            }

            res.json({
                message: 'Administrator login successful.'
            });
        });
    });
});

// Check administrator login status
app.get('/api/session', (req, res) => {
    res.json({
        isAdmin: Boolean(req.session && req.session.isAdmin)
    });
});

// Administrator logout
app.post('/api/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: 'Unable to log out.'
            });
        }

        res.clearCookie('connect.sid');
        res.json({
            message: 'Administrator logged out successfully.'
        });
    });
});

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
// Sample matches and results
const matches = [
    {
        id: 1,
        opponent: 'Team A',
        date: '2026-11-15',
        location: 'Crosskey Village Park',
        status: 'Upcoming',
        warriorsScore: null,
        opponentScore: null
    },
    {
        id: 2,
        opponent: 'Team B',
        date: '2026-11-22',
        location: 'Crosskey Village Park',
        status: 'Upcoming',
        warriorsScore: null,
        opponentScore: null
    },
    {
        id: 3,
        opponent: 'Team C',
        date: null,
        location: null,
        status: 'Completed',
        warriorsScore: 3,
        opponentScore: 1
    },
    {
        id: 4,
        opponent: 'Team D',
        date: null,
        location: null,
        status: 'Completed',
        warriorsScore: 2,
        opponentScore: 2
    }
];
// Get all players
app.get('/api/players', (req, res) => {
    res.json(players);
});

// Get all matches (public access)
app.get('/api/matches', (req, res) => {
    res.json(matches);
});

// Validate player information before saving
function validatePlayerData(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return { error: 'Invalid player information.' };
    }

    const name = typeof data.name === 'string' ? data.name.trim() : '';
    const position = typeof data.position === 'string'
        ? data.position.trim()
        : '';
    const number = data.number;

    if (!name || name.length > 60) {
        return { error: 'Player name is required and must be 60 characters or fewer.' };
    }

    if (!Number.isInteger(number) || number < 1 || number > 99) {
        return { error: 'Jersey number must be a whole number from 1 to 99.' };
    }

    if (!position || position.length > 30) {
        return { error: 'Player position is required and must be 30 characters or fewer.' };
    }

    return {
        player: {
            name,
            number,
            position
        }
    };
}

// Validate match information before saving
function validateMatchData(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return { error: 'Invalid match information.' };
    }

    const opponent = typeof data.opponent === 'string'
        ? data.opponent.trim()
        : '';

    const date = data.date;
    const location = typeof data.location === 'string'
        ? data.location.trim()
        : '';

    const status = data.status;

    if (!opponent || opponent.length > 60) {
        return { error: 'Opponent name is required and must be 60 characters or fewer.' };
    }

    if (!['Upcoming', 'Completed'].includes(status)) {
        return { error: 'Match status must be Upcoming or Completed.' };
    }

    if (typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(Date.parse(`${date}T00:00:00`)) ||
        new Date(`${date}T00:00:00`).toISOString().slice(0, 10) !== date) {
        return { error: 'A valid match date is required.' };
    }

    if (!location || location.length > 100) {
        return { error: 'Match location is required and must be 100 characters or fewer.' };
    }

    let warriorsScore = null;
    let opponentScore = null;

    if (status === 'Completed') {
        warriorsScore = data.warriorsScore;
        opponentScore = data.opponentScore;

        if (!Number.isInteger(warriorsScore) || warriorsScore < 0 ||
            !Number.isInteger(opponentScore) || opponentScore < 0) {
            return { error: 'Completed matches require valid non-negative scores.' };
        }
    }

    return {
        match: {
            opponent,
            date,
            location,
            status,
            warriorsScore,
            opponentScore
        }
    };
}

// Add a new match or completed result
app.post('/api/matches', requireAdmin, (req, res) => {
    const validation = validateMatchData(req.body);

    if (validation.error) {
        return res.status(400).json({
            message: validation.error
        });
    }

    const newMatch = {
        id: matches.length > 0
            ? Math.max(...matches.map(match => match.id)) + 1
            : 1,
        ...validation.match
    };

    if (newMatch.status === 'Completed') {
        if (newMatch.warriorsScore > newMatch.opponentScore) {
            newMatch.result = 'Win';
        } else if (newMatch.warriorsScore < newMatch.opponentScore) {
            newMatch.result = 'Loss';
        } else {
            newMatch.result = 'Draw';
        }
    }

    matches.push(newMatch);

    res.status(201).json(newMatch);
});
// Update an existing match or result
app.put('/api/matches/:id', requireAdmin, (req, res) => {
    const matchId = Number(req.params.id);

    if (!Number.isInteger(matchId) || matchId < 1) {
        return res.status(400).json({
            message: 'Invalid match ID.'
        });
    }

    const validation = validateMatchData(req.body);

    if (validation.error) {
        return res.status(400).json({
            message: validation.error
        });
    }

    const match = matches.find(m => m.id === matchId);

    if (!match) {
        return res.status(404).json({
            message: 'Match not found.'
        });
    }

    Object.assign(match, validation.match);

    if (match.status === 'Completed') {
        if (match.warriorsScore > match.opponentScore) {
            match.result = 'Win';
        } else if (match.warriorsScore < match.opponentScore) {
            match.result = 'Loss';
        } else {
            match.result = 'Draw';
        }
    } else {
        delete match.result;
    }

    res.json(match);
});

// Delete a match or result
app.delete('/api/matches/:id', requireAdmin, (req, res) => {
    const matchId = Number(req.params.id);

    if (!Number.isInteger(matchId) || matchId < 1) {
        return res.status(400).json({
            message: 'Invalid match ID.'
        });
    }

    const matchIndex = matches.findIndex(m => m.id === matchId);

    if (matchIndex === -1) {
        return res.status(404).json({
            message: 'Match not found.'
        });
    }

    const deletedMatch = matches.splice(matchIndex, 1);

    res.json({
        message: 'Match deleted successfully.',
        match: deletedMatch[0]
    });
});
 // Add a new player
app.post('/api/players', requireAdmin, (req, res) => {
    const validation = validatePlayerData(req.body);

    if (validation.error) {
        return res.status(400).json({
            message: validation.error
        });
    }

    const newPlayer = {
        id: players.length + 1,
        ...validation.player
    };

    players.push(newPlayer);

    res.status(201).json(newPlayer);
});


// Update an existing player
app.put('/api/players/:id', requireAdmin, (req, res) => {
    const playerId = Number(req.params.id);

    if (!Number.isInteger(playerId) || playerId < 1) {
        return res.status(400).json({
            message: 'Invalid player ID.'
        });
    }

    const validation = validatePlayerData(req.body);

    if (validation.error) {
        return res.status(400).json({
            message: validation.error
        });
    }

    const player = players.find(p => p.id === playerId);

    if (!player) {
        return res.status(404).json({
            message: 'Player not found'
        });
    }

    player.name = validation.player.name;
    player.number = validation.player.number;
    player.position = validation.player.position;

    res.json(player);
});


// Delete a player
app.delete('/api/players/:id', requireAdmin, (req, res) => {
    const playerId = Number(req.params.id);

    if (!Number.isInteger(playerId) || playerId < 1) {
        return res.status(400).json({
            message: 'Invalid player ID.'
        });
    }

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

// Start server only when this file is run directly
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Wakanda Warriors server is running on port ${PORT}`);
    });
}

// Export the app for automated testing
module.exports = app;