import express from 'express';
const app = express();
const port = 3200;
import path from 'path';
import { fileURLToPath } from 'url';

// Importare le route dal modulo routes.js
import ip from './ip.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

// Utilizzare il middleware per le route
app.use('/ip', ip);


app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});