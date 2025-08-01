import express from 'express';
import fetch from 'node-fetch';
import Recrypt from '@ironcorelabs/recrypt-node-binding';

const router = express.Router();
const Api256 = new Recrypt.Api256();
const userKeys = Api256.generateKeyPair();
const signingKeys = Api256.generateEd25519KeyPair();

async function READ(){
    const data = {
        PDCName: 'PDCTreatmentInformation',
        dataType: '',
        orgUserId: 'appUser',
        assetID: 'asset1',
        assetText: 'Text from UserClient'
    };
    try {

        const rmResponse = await fetch('http://localhost:3100/rm/READ', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!rmResponse.ok) {
            throw new Error(`Error sending request READ to RM. Status: ${rmResponse.status}`);
        }

        res.json({ message: 'READ request sent to RM' });
    } catch (error) {
        console.error('Error sending READ request to RM:', error);
        res.status(500).json({ message: 'Error sending READ request to RM', error: error.message });
    }
}
READ();

router.post('/CREATE', async (req, res) => {
    const { plaintext } = req.body;

    console.log('Received plaintext:', plaintext);
    const plaintextBuffer = Buffer.from(plaintext, 'utf-8');

    try {
        const encryptedValue = encryptionFunction(plaintextBuffer);

        const rmResponse = await fetch('http://localhost:3100/rm/CREATE', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ encryptedValue: encryptedValue.toString('base64') })
        });

        if (!rmResponse.ok) {
            throw new Error(`Error sending encryptedValue to RM. Status: ${rmResponse.status}`);
        }

        res.json({ message: 'Encrypted value sent to RM' });
    } catch (error) {
        console.error('Error sending encryptedValue to RM:', error);
        res.status(500).json({ message: 'Error sending encryptedValue to RM', error: error.message });
    }
});
router.post('/READ', async (req, res) => {
    const { encryptedValue } = req.body;

    if (!encryptedValue) {
        return res.status(400).json({ message: 'No encryptedValue provided.' });
    }

    // Converti l'encryptedValue da base64 a Buffer
    const encryptedBuffer = Buffer.from(encryptedValue, 'base64');

    if (!Buffer.isBuffer(encryptedBuffer)) {
        return res.status(400).json({ message: 'Invalid encryptedValue format.' });
    }

    console.log('RM Received encryptedValue');

    // Invia i dati a userClient per ulteriori elaborazioni
    try {
        const userClientResponse = await fetch('http://localhost:3000/userClient/encryptedValue', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ encryptedValue: encryptedValue })
        });

        if (!userClientResponse.ok) {
            throw new Error(`Error forwarding encryptedValue to userClient. Status: ${userClientResponse.status}`);
        }

        console.log('RM sent encryptedValue to UserClient');

        res.json({ message: 'Encrypted value received and processed in RM' });
    } catch (error) {
        console.error('Error forwarding encryptedValue to userClient:', error);
        res.status(500).json({ message: 'Error forwarding encryptedValue to userClient', error: error.message });
    }
});
router.post('/UPDATE', async (req, res) => {
    const { encryptedValue } = req.body;

    if (!encryptedValue) {
        return res.status(400).json({ message: 'No encryptedValue provided.' });
    }

    // Converti l'encryptedValue da base64 a Buffer
    const encryptedBuffer = Buffer.from(encryptedValue, 'base64');

    if (!Buffer.isBuffer(encryptedBuffer)) {
        return res.status(400).json({ message: 'Invalid encryptedValue format.' });
    }

    console.log('RM Received encryptedValue');

    // Invia i dati a userClient per ulteriori elaborazioni
    try {
        const userClientResponse = await fetch('http://localhost:3000/userClient/encryptedValue', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ encryptedValue: encryptedValue })
        });

        if (!userClientResponse.ok) {
            throw new Error(`Error forwarding encryptedValue to userClient. Status: ${userClientResponse.status}`);
        }

        console.log('RM sent encryptedValue to UserClient');

        res.json({ message: 'Encrypted value received and processed in RM' });
    } catch (error) {
        console.error('Error forwarding encryptedValue to userClient:', error);
        res.status(500).json({ message: 'Error forwarding encryptedValue to userClient', error: error.message });
    }
});
router.post('/DELETE', async (req, res) => {
    const { encryptedValue } = req.body;

    if (!encryptedValue) {
        return res.status(400).json({ message: 'No encryptedValue provided.' });
    }

    // Converti l'encryptedValue da base64 a Buffer
    const encryptedBuffer = Buffer.from(encryptedValue, 'base64');

    if (!Buffer.isBuffer(encryptedBuffer)) {
        return res.status(400).json({ message: 'Invalid encryptedValue format.' });
    }

    console.log('RM Received encryptedValue');

    // Invia i dati a userClient per ulteriori elaborazioni
    try {
        const userClientResponse = await fetch('http://localhost:3000/userClient/encryptedValue', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ encryptedValue: encryptedValue })
        });

        if (!userClientResponse.ok) {
            throw new Error(`Error forwarding encryptedValue to userClient. Status: ${userClientResponse.status}`);
        }

        console.log('RM sent encryptedValue to UserClient');

        res.json({ message: 'Encrypted value received and processed in RM' });
    } catch (error) {
        console.error('Error forwarding encryptedValue to userClient:', error);
        res.status(500).json({ message: 'Error forwarding encryptedValue to userClient', error: error.message });
    }
});

router.post('/encryptedValue', async (req, res) => {
    const { encryptedValue } = req.body;

    if (!encryptedValue) {
        return res.status(400).json({ message: 'No encryptedValue provided.' });
    }

    try {
        const encryptedBuffer = Buffer.from(encryptedValue, 'base64');

        console.log('UserClient received encryptedValue');

        decryptionFunction(encryptedBuffer);

        res.json({ message: 'Encrypted value processed in userClient' });
    } catch (error) {
        console.error('Decryption error:', error);
        res.status(500).json({ message: 'Decryption failed', error: error.message });
    }
});

function encryptionFunction(plaintextBuffer) {
    try {
        const plaintext = ensureBufferSize(plaintextBuffer, 384);
        return Api256.encrypt(plaintext, userKeys.publicKey, signingKeys.privateKey);
    } catch (error) {
        console.error('Encryption error:', error);
        throw new Error('Encryption failed');
    }
}

function decryptionFunction(encryptedBuffer) {
    try {
        const decryptedValue = Api256.decrypt(encryptedBuffer, userKeys.privateKey);
        console.log("Decrypted Value: ", decryptedValue.toString());
    } catch (error) {
        console.error('Decryption error:', error);
        throw new Error('Decryption failed');
    }
}

function ensureBufferSize(buffer, size) {
    if (buffer.length > size) {
        throw new Error(`Buffer is too large. Expected size: ${size}, but got: ${buffer.length}`);
    }
    const newBuffer = Buffer.alloc(size);
    buffer.copy(newBuffer);
    return newBuffer;
}

export default router;
