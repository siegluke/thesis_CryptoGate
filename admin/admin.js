import express from 'express';
import fetch from 'node-fetch';
import Recrypt from '@ironcorelabs/recrypt-node-binding';

const router = express.Router();
const Api256 = new Recrypt.Api256();
const userKeys = Api256.generateKeyPair();
const signingKeys = Api256.generateEd25519KeyPair();
const deviceKeys = Api256.generateKeyPair();

console.log("Private: ", userKeys.privateKey.toString('hex'))
console.log("Public X: ", userKeys.publicKey.x.toString('hex'))
console.log("Public Y: ", userKeys.publicKey.y.toString('hex'))
console.log("Private Sign: ", signingKeys.privateKey.toString('hex'));
console.log("Public Sign: ", signingKeys.publicKey.toString('hex'));

const FirstKeyHex = '322d629145512cd8f78fc405402ee29dde73f9280ed3a4184c7afb6f12d1d442';
const SecondKeyHexX = '39dfd2f1630c86c9343d9fa24640da6284899f31d43c4664f3813e0e3e30ff8e';
const SecondKeyHexY = '3c52cf63cdbe3d16d195f8ab6238c1e2c2286f3bdfd7807d54e9e317cb31249e';
const signingPrivateKeys = 'b42a8984cd58eee446d7101f94fae8c03ee7d33a9909d04902cb9043a3264932e71abab1f8748ab453589a2a94a1fa59901443459cfb066dcf05d0767f616dfc'; //role doctor

const FirstKeyHexBuffer = hexToBuffer(FirstKeyHex);
const SecondKeyHexXBuffer = hexToBuffer(SecondKeyHexX);
const SecondKeyHexYBuffer = hexToBuffer(SecondKeyHexY);
const signingPrivateKeysBuffer = hexToBuffer(signingPrivateKeys)
const secondKeysBuffer = {
    x: SecondKeyHexXBuffer,
    y: SecondKeyHexYBuffer
};

const userToDeviceTransformKey = Api256.generateTransformKey(FirstKeyHexBuffer, secondKeysBuffer, signingPrivateKeysBuffer);


console.log("Delegation key: ", userToDeviceTransformKey);
console.log("toPublic: ", userToDeviceTransformKey.toPublicKey.x.toString('hex'));
console.log("toPublic: ", userToDeviceTransformKey.toPublicKey.y.toString('hex'));
console.log("ephemeralKey: ", userToDeviceTransformKey.ephemeralPublicKey.x.toString('hex'));
console.log("ephemeralKey: ", userToDeviceTransformKey.ephemeralPublicKey.y.toString('hex'));
console.log("encryptedTempkey: ", userToDeviceTransformKey.encryptedTempKey.toString('hex'));
console.log("hasedTEmpkey: ", userToDeviceTransformKey.hashedTempKey.toString('hex'));
console.log("publicSign: ", userToDeviceTransformKey.publicSigningKey.toString('hex'));
console.log("signature: ", userToDeviceTransformKey.signature.toString('hex'));

function hexToBuffer(hexString) {
    return Buffer.from(hexString, 'hex');
}

function createDelegationKeyI(PDCPrivateKey,roleIntermediaryKey, roleSigningPrivateKey){
    
}

