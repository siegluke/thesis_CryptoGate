import express from 'express';
import fetch from 'node-fetch';
import Recrypt from '@ironcorelabs/recrypt-node-binding';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';


const filePathDelegationKeyII='./delegationKeysII.json'

const router = express.Router();
const Api256 = new Recrypt.Api256();

router.post('/encryptedValueFromRM', async (req, res) => {
    const { transformedEncryptedValue, role } = req.body;

    /*const signingPrivateKey = 'b42a8984cd58eee446d7101f94fae8c03ee7d33a9909d04902cb9043a3264932e71abab1f8748ab453589a2a94a1fa59901443459cfb066dcf05d0767f616dfc';
    const privateIntermediaryKey='322d629145512cd8f78fc405402ee29dde73f9280ed3a4184c7afb6f12d1d442';
    const rolePrivateKey = '47e68d1c3a62942cf07eaa1039338da4c031628639adab231e1b76cceae8c4c0'
    const userPubliKeyX = '39dfd2f1630c86c9343d9fa24640da6284899f31d43c4664f3813e0e3e30ff8e';
    const userPubliKeyY = '3c52cf63cdbe3d16d195f8ab6238c1e2c2286f3bdfd7807d54e9e317cb31249e';
    const signingPrivateKeyBuffer = hexToBuffer(signingPrivateKey);
    const rolePrivateKeyBuffer=hexToBuffer(rolePrivateKey);
    const privateIntermediaryKeyBuffer=hexToBuffer(privateIntermediaryKey)
    const userPubliKeyXBuffer = hexToBuffer(userPubliKeyX)
    const userPubliKeyYBuffer = hexToBuffer(userPubliKeyY)
    const userKeysBuffer = {
        x: userPubliKeyXBuffer,
        y: userPubliKeyYBuffer
    };*/

    //ATTENZIONE QUI
    const signingPrivateKey = 'b42a8984cd58eee446d7101f94fae8c03ee7d33a9909d04902cb9043a3264932e71abab1f8748ab453589a2a94a1fa59901443459cfb066dcf05d0767f616dfc';
    const signingPrivateKeyBuffer = hexToBuffer(signingPrivateKey);

    if (!transformedEncryptedValue) {
        return res.status(400).json({ message: 'No encryptedValue provided.' });
    }

    var combinedObject=convertEncryptedValue(transformedEncryptedValue);

    console.log("######### Encrypted value #################", combinedObject)

    const delegationKeyII = fetchDelegationKeyII(role);

    /*const userToDeviceTransformKey = Api256.generateTransformKey(privateIntermediaryKeyBuffer, userKeysBuffer, signingPrivateKeyBuffer);
    console.log("TransformKeyII: ", userToDeviceTransformKey);
    console.log("Ephemeral X: ", userToDeviceTransformKey.ephemeralPublicKey.x.toString('hex'));
    console.log("Ephemeral Y: ", userToDeviceTransformKey.ephemeralPublicKey.y.toString('hex'));
    console.log("encryptedTempKey: ", userToDeviceTransformKey.encryptedTempKey.toString('hex'));
    console.log("hashedTEmpKey: ", userToDeviceTransformKey.hashedTempKey.toString('hex'));
    console.log("publicSigni: ", userToDeviceTransformKey.publicSigningKey.toString('hex'));
    console.log("signature: ", userToDeviceTransformKey.signature.toString('hex'));*/

    const transformedEncryptedValueII = Api256.transform(combinedObject, delegationKeyII, signingPrivateKeyBuffer);

    console.log("####### Transformed EncryptedValue II ###########", transformedEncryptedValueII);

    /*const decryptedValue = Api256.decrypt(transformedEncryptedValueII, rolePrivateKeyBuffer);
    console.log("Decrypted Value: ", decryptedValue.toString());*/

    // Invia i dati a userClient per ulteriori elaborazioni
    try {
        const RMResponse = await fetch('http://localhost:3100/rm/encryptedValue', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ transformedEncryptedValueII: transformedEncryptedValueII })
        });

        if (!RMResponse.ok) {
            throw new Error(`Error forwarding encryptedValue II to RM. Status: ${RMResponse.status}`);
        }

        console.log('IP sent back transformed encryptedValue to RM');

        res.json({ message: 'Encrypted value received and processed in RM' });
    } catch (error) {
        console.error('Error forwarding encryptedValue from IP to RM:', error);
        res.status(500).json({ message: 'Error forwarding encryptedValue from IP to RM', error: error.message });
    }
});

function fetchDelegationKeyII(role){
    const rawData = fs.readFileSync(filePathDelegationKeyII);
    const data = JSON.parse(rawData);
    const doctorKeyData = data.delegationKeysII.find(entry => entry.role === role);
  
  // Assicurati che l'oggetto esista
  if (doctorKeyData) {
    // Prendi la prima chiave dall'array "key"
    const keyData = doctorKeyData.key[0];

    const toPublicKeyXBuffer = hexToBuffer(keyData.toPublicKey.x);
    const toPublicKeyYBuffer = hexToBuffer(keyData.toPublicKey.y);
    const ephemeralPublicKeyXBuffer = hexToBuffer(keyData.ephemeralPublicKey.x);
    const ephemeralPublicKeyYBuffer = hexToBuffer(keyData.ephemeralPublicKey.y);

    // Encrypted and hashed keys
    const encryptedTempKeyBuffer = hexToBuffer(keyData.encryptedTempKey);
    const hashedTempKeyBuffer = hexToBuffer(keyData.hashedTempKey);

    // Signing key and signature
    const publicSigningKeyBuffer = hexToBuffer(keyData.publicSigningKey);
    const signatureBuffer = hexToBuffer(keyData.signature);

    // Organize into an object if needed
    const delegationKey = {
    toPublicKey: {
        x: toPublicKeyXBuffer,
        y: toPublicKeyYBuffer
    },
    ephemeralPublicKey: {
        x: ephemeralPublicKeyXBuffer,
        y: ephemeralPublicKeyYBuffer
    },
    encryptedTempKey: encryptedTempKeyBuffer,
    hashedTempKey: hashedTempKeyBuffer,
    publicSigningKey: publicSigningKeyBuffer,
    signature: signatureBuffer
};
    
    // Output dei dati
    console.log('Delegation Key II:', delegationKey);
    return delegationKey;
  } else {
    console.error('No data found for role "doctor".');
    return null;
  }
}


function hexToBuffer(hexString) {
    return Buffer.from(hexString, 'hex');
}

function convertToBuffer(bufferObject) {
    if ((bufferObject && bufferObject.type === 'Buffer' && Array.isArray(bufferObject.data))) {
        return Buffer.from(bufferObject.data);
    }
}
function convertEncryptedValue(transformedEncryptedValue){
    const ephemeralPublicKeyXBuffer = convertToBuffer(transformedEncryptedValue.ephemeralPublicKey.x);
    const ephemeralPublicKeyYBuffer = convertToBuffer(transformedEncryptedValue.ephemeralPublicKey.y);
    const encryptedMessageBuffer = convertToBuffer(transformedEncryptedValue.encryptedMessage);
    const authHashBuffer = convertToBuffer(transformedEncryptedValue.authHash);
    const publicSigningKeyBuffer = convertToBuffer(transformedEncryptedValue.publicSigningKey);
    const signatureBuffer = convertToBuffer(transformedEncryptedValue.signature);

    const transformBlocksBuffers = transformedEncryptedValue.transformBlocks.map(block => {
        console.log('Transform block:', block.publicKey); // Debugging line
        const publicKeyX = Buffer.from(block.publicKey.x)
        const publicKeyY = Buffer.from(block.publicKey.y)
        const publicKey = {
            x: publicKeyX,
            y: publicKeyY
        };
        const randompublicKeyX = Buffer.from(block.randomTransformPublicKey.x)
        const randompublicKeyY = Buffer.from(block.randomTransformPublicKey.y)
        const randompublicKey = {
            x: randompublicKeyX,
            y: randompublicKeyY
        };
        return {
            publicKey: publicKey,
            encryptedTempKey: convertToBuffer(block.encryptedTempKey),
            randomTransformPublicKey: randompublicKey,
            randomTransformEncryptedTempKey: convertToBuffer(block.randomTransformEncryptedTempKey),
        };
    });
    const combinedObject = {
        ephemeralPublicKey: {
            x: ephemeralPublicKeyXBuffer,
            y: ephemeralPublicKeyYBuffer
        },
        encryptedMessage: encryptedMessageBuffer,
        authHash: authHashBuffer,
        publicSigningKey: publicSigningKeyBuffer,
        signature: signatureBuffer,
        transformBlocks: transformBlocksBuffers,
    };
    return combinedObject;
}





export default router;