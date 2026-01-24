const express = require('express');
const bodyParser = require('body-parser');
const { authentication, authenticateToken } = require('./middleware');

const app = express();
app.use(bodyParser.json());

app.post('/your-route', authentication, (req, res) => {
    // your handler code
});

app.use('/some-route', authenticateToken, (req, res) => {
    // handler code for some-route
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});