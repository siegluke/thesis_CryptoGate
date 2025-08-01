import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/*const policy = { 
    role: 'intern', 
    action: 'CREATE', 
    PDC: 'PDCTreatmentInformation', 
    dataType: '' 
};

var result=await policyExists(policy);
console.log(result);*/

export default async function policyExists(pol) {
    try {
        const filePath = path.join(__dirname, 'policies.json');
        
        const data = await fs.promises.readFile(filePath, 'utf-8');
        
        const json = JSON.parse(data);
        
        if (!Array.isArray(json.policies)) {
            throw new Error('Invalid JSON structure: "policies" is not an array.');
        }

        const exists = json.policies.some(policy =>
            policy.role === pol.role &&
            policy.action === pol.action &&
            policy.PDC === pol.PDC &&
            policy.dataType === pol.dataType
        );

        return exists;
    } catch (error) {
        console.error('Error checking policy existence:', error);
        return false;
    }
}

