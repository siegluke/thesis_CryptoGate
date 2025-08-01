import express from 'express';
import fetch from 'node-fetch';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import Recrypt from '@ironcorelabs/recrypt-node-binding';

const router = express.Router();
const filePathDelegationKeyI='./delegationKeysI.json'

'use strict';

import fabric from 'fabric-network';
import Wallets from 'fabric-network';
import FabricCAServices from 'fabric-ca-client';
import path from 'path';
import * as gateway from './test-application/gateway.js';
import policyExists from './policies.js';
import * as caUtil from './test-application/CAUtil.js';
import * as appUtil from './test-application/AppUtil.js';


var channelName = 'mychannel';
var chaincodeName; // = 'PDCPatientInformation';
const mspOrg1 = 'Org1MSP';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const walletPath = path.join(__dirname, 'wallet');
var org1UserId; // = 'appUser';
var action; //='CREATE';
var assetID; //='asset1';
var assetText; //='PatienInfo';
var role='doctor';
var PDCName;
var dataType;


function prettyJSONString(inputString) {
	return JSON.stringify(JSON.parse(inputString), null, 2);
}

//proxy Re-Encryption and connection with IP
const Api256 = new Recrypt.Api256();

const string = "testo nascosto"; 
const plaintext = fromStringtoBuffer(string)

const signingPrivateKey = 'b42a8984cd58eee446d7101f94fae8c03ee7d33a9909d04902cb9043a3264932e71abab1f8748ab453589a2a94a1fa59901443459cfb066dcf05d0767f616dfc';
const signingPrivateKeyBuffer = hexToBuffer(signingPrivateKey);

//generate key pair
/*const deviceKeys = Api256.generateKeyPair();
console.log(deviceKeys.privateKey.toString('hex'));
console.log(deviceKeys.publicKey.x.toString('hex'))
console.log(deviceKeys.publicKey.y.toString('hex'))*/
/*const privateKeyPDC = '0124bef0412f297ea4c73ce2d25e673a45e4d61f9dd83cd5bb403c26575d37b2';
const userPubliKeyX = '6c6848ffe3d0a1ee6ac40a6c3e9d17027351da89b72a15b4b97089874c12a94a';
const userPubliKeyY = '7f1e4b70d24234ea120b4cf8eb89908d8adea67690b7e5ae76eb25b7606102f6';
const publicIntermediaryKeyX = '8160d6f0a75ef3189bb7589ba6902f3d8c55fec603c1b9592fb1ca34d20c57f2';
const publicIntermediaryKeyY = '4679db8927c27ec926e927dcea1432357557c949c309df860471b20ec580e44f';
const intermediaryPrivateKey ='322d629145512cd8f78fc405402ee29dde73f9280ed3a4184c7afb6f12d1d442';
const signingPrivateKey = 'b42a8984cd58eee446d7101f94fae8c03ee7d33a9909d04902cb9043a3264932e71abab1f8748ab453589a2a94a1fa59901443459cfb066dcf05d0767f616dfc';
const userKeyPrivate = '47e68d1c3a62942cf07eaa1039338da4c031628639adab231e1b76cceae8c4c0';
const userKeyPrivateBuffer = hexToBuffer(userKeyPrivate);
const privatePDCBuffer = hexToBuffer(privateKeyPDC);
const userPubliKeyXBuffer = hexToBuffer(userPubliKeyX);
const userPubliKeyYBuffer = hexToBuffer(userPubliKeyY);
const publicIntermediaryKeyXBuffer = hexToBuffer(publicIntermediaryKeyX);
const publicIntermediaryKeyYBuffer = hexToBuffer(publicIntermediaryKeyY);
const signingPrivateKeyBuffer = hexToBuffer(signingPrivateKey);
const intermediaryPrivateKeyBuffer = hexToBuffer(intermediaryPrivateKey)
const userKeysBuffer = {
    x: userPubliKeyXBuffer,
    y: userPubliKeyYBuffer
};
const intermediaryKeysBuffer = {
    x: publicIntermediaryKeyXBuffer,
    y: publicIntermediaryKeyYBuffer
};

const encryptedValue = Api256.encrypt(plaintext, userKeysBuffer, signingPrivateKeyBuffer);

console.log("encryptedValue plaintext: ", encryptedValue)
const decryptedValueFirst = Api256.decrypt(encryptedValue, privatePDCBuffer);

console.log("Decrypted encryptedValue with privatePDC: ", decryptedValueFirst)*/

//const delegationKey = fetchDelegationKeyI(role);
//console.log("delegation key: ", delegationKey);

/*const userToDeviceTransformKey = Api256.generateTransformKey(privatePDCBuffer, intermediaryKeysBuffer, signingPrivateKeyBuffer);
console.log("TransformKey: ", userToDeviceTransformKey);
console.log("Ephemeral X: ", userToDeviceTransformKey.ephemeralPublicKey.x.toString('hex'));
console.log("Ephemeral Y: ", userToDeviceTransformKey.ephemeralPublicKey.y.toString('hex'));
console.log("encryptedTempKey: ", userToDeviceTransformKey.encryptedTempKey.toString('hex'));
console.log("hashedTEmpKey: ", userToDeviceTransformKey.hashedTempKey.toString('hex'));
console.log("publicSigni: ", userToDeviceTransformKey.publicSigningKey.toString('hex'));
console.log("signature: ", userToDeviceTransformKey.signature.toString('hex'));*/

//encryptedValue from userClient
//console.log("######### Transform ###########")
//const transformedEncryptedValue = Api256.transform(encryptedValue, delegationKey, signingPrivateKeyBuffer);

//console.log("Transformed Value: ", transformedEncryptedValue);

/*console.log("######### Decrypt ###########")
const decryptedValue = Api256.decrypt(transformedEncryptedValue, intermediaryPrivateKeyBuffer);
console.log("Decrypted Value: ", decryptedValue.toString());*/

//sendTransformedEncryptedValueToIP(transformedEncryptedValue,role);


router.post('/CREATE', async (req, res) => {

    const { PDCName, dataType, encryptedValue, orgUserId, assetID, assetText } = req.body;

    const action = "CREATE";
    var role='appUser'; //bisogna capirlo durante l'autenticazione

    //CONTROL POLICY
    const policy = { 
        role: role, 
        action: action, 
        PDC: PDCName, 
        dataType: dataType 
    };
    try {
        const exists = await policyExists(policy);      
        if (exists) {
            console.log('Policy exists, proceeding...');
        } else {
            return res.status(400).send('Policy does not exist.');
        }
    } catch (error) {
        console.error('Error checking policy:', error);
        return res.status(500).send('Internal server error.');
    }

    if (!encryptedValue) {
        return res.status(400).json({ message: 'No encryptedValue provided.' });
    }

    // Converti l'encryptedValue da base64 a Buffer
    const encryptedBuffer = Buffer.from(encryptedValue, 'base64');

    if (!Buffer.isBuffer(encryptedBuffer)) {
        return res.status(400).json({ message: 'Invalid encryptedValue format.' });
    }

    console.log('######## RM Received encryptedValue ##########');

    connectGatewayFabricCREATE(orgUserId, assetID, assetText, PDCName);
   
});
router.post('/READ', async (req, res) => {

    const { PDCName, dataType, orgUserId, assetID, assetText } = req.body;

    const action = "READ";
    var role='appUser'; //bisogna capirlo durante l'autenticazione

    //CONTROL POLICY
    const policy = { 
        role: role, 
        action: action, 
        PDC: PDCName, 
        dataType: dataType 
    };
    try {
        const exists = await policyExists(policy);      
        if (exists) {
            console.log('Policy exists, proceeding...');
        } else {
            return res.status(400).send('Policy does not exist.');
        }
    } catch (error) {
        console.error('Error checking policy:', error);
        return res.status(500).send('Internal server error.');
    }

    var result = connectGatewayFabricREAD(org1UserId, assetID, PDCName);

    console.log(`*** Result: ${prettyJSONString(result.toString())}`)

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

async function sendTransformedEncryptedValueToIP(transformedEncryptedValue, role){
    try {
        const userClientResponse = await fetch('http://localhost:3200/ip/encryptedValueFromRM', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ transformedEncryptedValue: transformedEncryptedValue, role: role })
        });

        if (!userClientResponse.ok) {
            throw new Error(`Error forwarding encryptedValue to userClient. Status: ${userClientResponse.status}`);
        }

        console.log('RM sent encryptedValue to IP');

        res.json({ message: 'Encrypted value received and processed in RM' });
    } catch (error) {
        console.error('Error forwarding encryptedValue to userClient:', error);
        /*res.status(500).json({ message: 'Error forwarding encryptedValue to userClient', error: error.message });*/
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
function fromStringtoBuffer(string) {
    //from string return encrypted Buffer
    try {
        string = Buffer.from(string)
        const plaintextBuffer = ensureBufferSize(string, 384);
        return plaintextBuffer;
    } catch (error) {
        console.error('Encryption error:', error);
        throw new Error('Encryption failed');
    }
}
function fetchDelegationKeyI(role){
    const rawData = fs.readFileSync(filePathDelegationKeyI);
    const data = JSON.parse(rawData);
    const doctorKeyData = data.delegationKeysI.find(entry => entry.role === role);
  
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
    console.log('Delegation Key:', delegationKey);
    return delegationKey;
  } else {
    console.error('No data found for role ', role);
    return null;
  }
}

function hexToBuffer(hexString) {
    return Buffer.from(hexString, 'hex');
}
async function connectGatewayFabricCREATE(org1UserId, assetID, assetText, chaincodeName){
    try {
		// build an in memory object with the network configuration (also known as a connection profile)
		const ccp = buildCCPOrg1();

		// build an instance of the fabric ca services client based on
		// the information in the network configuration
		const caClient = buildCAClient(FabricCAServices, ccp, 'ca.org1.example.com');

		// setup the wallet to hold the credentials of the application user
		const wallet = await buildWallet(Wallets, walletPath);

		// in a real application this would be done on an administrative flow, and only once
		await enrollAdmin(caClient, wallet, mspOrg1);

		// in a real application this would be done only when a new user was required to be added
		// and would be part of an administrative flow
		await registerAndEnrollUser(caClient, wallet, mspOrg1, org1UserId, 'org1.department1');

		// Create a new gateway instance for interacting with the fabric network.
		// In a real application this would be done as the backend server session is setup for
		// a user that has been verified.
		const gateway = new fabric.Gateway();

		try {
			// setup the gateway instance
			// The user will now be able to create connections to the fabric network and be able to
			// submit transactions and query. All transactions submitted by this gateway will be
			// signed by this user using the credentials stored in the wallet.
			await gateway.connect(ccp, {
				wallet,
				identity: org1UserId,
				discovery: { enabled: true, asLocalhost: true } // using asLocalhost as this gateway is using a fabric network deployed locally
			});

			// Build a network instance based on the channel where the smart contract is deployed
			const network = await gateway.getNetwork(channelName);

			// Get the contract from the network.
			const contract = network.getContract(chaincodeName);

			let result;

			console.log('\n--> Submit Transaction: CreateAsset, creates new asset by SDK Javascript');
			result = await contract.submitTransaction('CreateAsset', assetID, assetText);
			console.log('*** Result: committed');
			if (`${result}` !== '') {
				console.log(`*** Result: ${prettyJSONString(result.toString())}`);
			}
		} finally {
			// Disconnect from the gateway when the application is closing
			// This will close all connections to the network
			gateway.disconnect();
		}
	} catch (error) {
		console.error(`******** FAILED to run the application: ${error}`);
	}
}
async function connectGatewayFabricREAD(org1UserId, assetID, chaincodeName){
    try {
		// build an in memory object with the network configuration (also known as a connection profile)
		const ccp = appUtil.buildCCPOrg1();

		// build an instance of the fabric ca services client based on
		// the information in the network configuration
		const caClient = caUtil.buildCAClient(FabricCAServices, ccp, 'ca.org1.example.com');

		// setup the wallet to hold the credentials of the application user
		const wallet = await appUtil.buildWallet(Wallets, walletPath);

		// in a real application this would be done on an administrative flow, and only once
		await caUtil.enrollAdmin(caClient, wallet, mspOrg1);

		// in a real application this would be done only when a new user was required to be added
		// and would be part of an administrative flow
		await caUtil.registerAndEnrollUser(caClient, wallet, mspOrg1, org1UserId, 'org1.department1');

		// Create a new gateway instance for interacting with the fabric network.
		// In a real application this would be done as the backend server session is setup for
		// a user that has been verified.
		const gateway = new fabric.Gateway();

		try {
			// setup the gateway instance
			// The user will now be able to create connections to the fabric network and be able to
			// submit transactions and query. All transactions submitted by this gateway will be
			// signed by this user using the credentials stored in the wallet.
			await gateway.connect(ccp, {
				wallet,
				identity: org1UserId,
				discovery: { enabled: true, asLocalhost: true } // using asLocalhost as this gateway is using a fabric network deployed locally
			});

			// Build a network instance based on the channel where the smart contract is deployed
			const network = await gateway.getNetwork(channelName);

			// Get the contract from the network.
			const contract = network.getContract(chaincodeName);

			let result;

			console.log('\n--> Evaluate Transaction: ReadAsset');
			result = await contract.evaluateTransaction('ReadAsset', assetID);
			console.log(`*** Result: ${prettyJSONString(result.toString())}`);
			if (`${result}` !== '') {
				console.log(`*** Result: ${prettyJSONString(result.toString())}`);
			}
            return result;
		} finally {
			// Disconnect from the gateway when the application is closing
			// This will close all connections to the network
			gateway.disconnect();
		}
	} catch (error) {
		console.error(`******** FAILED to run the application: ${error}`);
	}
}
connectGatewayFabricREAD("appUser", "asset1","PDCTreatmentInformation");

async function sendToUserClientEncryptedValue(){
     /*try {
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
    }*/
}

export default router;
