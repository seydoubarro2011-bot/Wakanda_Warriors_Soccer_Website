const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Enter administrator password: ', async (password) => {
    try {
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: 'admin',
                password: password
            })
        });

        const result = await response.json();

        console.log('HTTP Status:', response.status);
        console.log('Response:', result);

    } catch (error) {
        console.log('Login test failed:', error.message);
    }

    rl.close();
});