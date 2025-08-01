import express from 'express';
const app = express();
const port = 3000;
import path from 'path';
import { fileURLToPath } from 'url';

// Importare le route dal modulo routes.js
import rm from './rm/rm.js';
import userClient from './userClient.js';
import ip from './ip.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

// Utilizzare il middleware per le route
app.use('/rm', rm);
app.use('/userClient', userClient);
app.use('/ip', ip);


// Usa express.static per servire file statici dalla directory 'public'
app.use(express.static(path.join(__dirname, 'public')));

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
