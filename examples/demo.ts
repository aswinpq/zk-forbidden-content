// examples/demo.ts
import { SDK } from '../src/sdk';
import { ethers } from 'ethers';

// Helper to convert simple strings to BigInt hashes just for demo purposes
// In a real app we would use Poseidon hashing for messages too.
function hashString(msg: string): bigint {
    const hashHex = ethers.keccak256(ethers.toUtf8Bytes(msg));
    return BigInt(hashHex) % 21888242871839275222246405745257275088548364400416034343698204186575808495617n; // BN254 scalar field prime
}

async function main() {
    console.log("🚀 Initializing No-Forbidden-Content ZKP Library\n");

    const sdk = new SDK();

    // 1. Policy Authority creates the forbidden list
    console.log("📝 1. Defining Forbidden Content Policy...");
    const forbiddenPhrases = [
        "insider_trading_info",
        "bribe_offer",
        "market_manipulation_scheme",
        "fraudulent_data"
    ];

    // Hash phrases to BN254 field elements
    const forbiddenListHashes = forbiddenPhrases.map(hashString);
    console.log("   Computing public policy commitment...");
    const publicForbiddenRoot = await sdk.computePolicy(forbiddenListHashes);
    console.log(`   Policy Root (Public): ${publicForbiddenRoot.toString().substring(0, 15)}...\n`);


    // 2. User selects messages to prove
    console.log("📨 2. User preparing private communications...");
    const myCleanMessages = [
        "hello team, how are you?",
        "the presentation is ready",
        "let's meet at 5pm",
        "market looks stable today"
    ];
    console.log("   Messages:", myCleanMessages);

    const messageHashes = myCleanMessages.map(hashString);


    // 3. Proving
    console.log("\n🔒 3. Generating Zero-Knowledge Proof (UltraPlonk)...");
    const { proof, publicRoot } = await sdk.generateProof({
        messages: messageHashes,
        forbiddenList: forbiddenListHashes
    });

    console.log("   ✅ Proof generated successfully!");
    console.log(`   Proof snippet: ${Buffer.from(proof as Uint8Array).toString('hex').substring(0, 40)}...\n`);


    // 4. Verifying
    console.log("🛡️ 4. Verifying Proof against Public Policy...");
    // The verifier ONLY sees the proof and the public policy root.
    // They do NOT see the user's messages or the forbidden phrases.
    const isValid = await sdk.verifyProof({
        proof,
        policyCommitment: publicRoot
    });

    if (isValid) {
        console.log("   ✅ VERIFIED: The user's messages do NOT contain any forbidden content!");
    } else {
        console.log("   ❌ REJECTED: Invalid proof.");
    }
}

main().catch(console.error);
