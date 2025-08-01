import { buildCAClient, registerAndEnrollUser, enrollAdmin } from './CAUtil.js';
import { buildCCPOrg1, buildWallet } from './AppUtil.js';


async function connectGateway(channelName, chaincodeName, mspOrg1, walletPath, org1UserId, action, assetID, assetText){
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
        const gateway = new Gateway();
    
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
    
            try {
                switch (action) {
                    case 'CREATE':
                        if (!assetID || !assetText) {
                            throw new Error('Missing policy data for CREATE action.');
                        }
                        await createAsset(assetID, assetText);
                        console.log('Asset created successfully.');
                        break;
        
                    case 'READ':
                        if (!assetID) {
                            throw new Error('Missing role data for READ action.');
                        }
                        const asset = await readAsset(assetID);
                        console.log('Asset read successfully:',);
                        break;
        
                    case 'UPDATE':
                        if (!assetID || !assetText) {
                            throw new Error('Missing policy data for UPDATE action.');
                        }
                        await updateAsset(assetId, assetText);
                        console.log('Asset updated successfully.');
                        break;
        
                    case 'DELETE':
                        if (!assetID) {
                            throw new Error('Missing data for DELETE action.');
                        }
                        await deleteAsset(assetID);
                        console.log('Asset deleted successfully.');
                        break;
        
                    default:
                        throw new Error(`Unsupported action type: ${action}`);
                }
            } catch (error) {
                console.error('Error handling action:', error);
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

async function createAsset(assetID, assetText){
    console.log('\n--> Submit Transaction: CreateAsset', assetID, assetText);
    result = await contract.submitTransaction('CreateAsset', assetID, assetText);
    console.log('*** Result: committed');
    if (`${result}` !== '') {
        console.log(`*** Result: ${prettyJSONString(result.toString())}`);
    }
    return result;
}

async function readAsset(assetID){
    console.log('\n--> Evaluate Transaction: ReadAsset', assetID);
    result = await contract.evaluateTransaction('ReadAsset', assetID);
    console.log(`*** Result: ${prettyJSONString(result.toString())}`);
    return result;
}
async function updateAsset(assetID, assetText){
    console.log('\n--> Submit Transaction: UpdateAsset', assetID, assetText);
    await contract.submitTransaction('UpdateAsset', assetID, assetText);
    console.log('*** Result: committed');
}
async function deleteAsset(assetID){
    console.log('\n--> Evaluate Transaction: DeleteAsset', assetID);
    result = await contract.evaluateTransaction('DeleteAsset', assetID);
    console.log(assetID, ` deleted`);
    return result;
}
