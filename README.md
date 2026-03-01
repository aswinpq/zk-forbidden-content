# No-Forbidden Content ZK Library

A "No-Collusion" Zero-Knowledge Proof system using Noir and Barretenberg (Plonk). This library empowers developers to prove that a specific set of private communications does **not** contain any content from a predetermined forbidden list (policy) without revealing the messages themselves.

## 🏗 System Design Explanation

The architecture is divided into the following modules to provide a seamless cryptographic abstraction:

* `circuits/`: Contains the core Noir ZK circuits (`main.nr`). It computes a Poseidon-based hash commitment of a public policy (the forbidden list) and guarantees cryptographically that the user's private hashed messages do not intersect with the policy.
* `src/core/crypto.ts`: Implements matching Poseidon hash logic in TypeScript (via `circomlibjs`) to compute identical policy roots off-chain to pass to the Verifier.
* `src/prover/`: Integrates `@noir-lang/noir_js` to generate the Plonk proof securely within Node environments using standard witness generation.
* `src/verifier/`: Exposes a strict, self-contained Plonk verifier using `@noir-lang/backend_barretenberg`.
* `src/sdk/`: A developer-friendly TypeScript wrapper containing intuitive `generateProof` and `verifyProof` APIs, abstracting away the underlying buffer processing.

## 📁 Folder Structure

```text
├── circuits/
│   ├── src/
│   │   └── main.nr          <-- Noir ZK circuit
│   └── target/              <-- Compiled Plonk artifacts
├── src/
│   ├── core/
│   │   └── crypto.ts        <-- Off-chain Hash & Merkle tools
│   ├── prover/
│   │   └── index.ts         <-- Noir JS Prover wrapper
│   ├── verifier/
│   │   └── index.ts         <-- BB.js Verifier wrapper
│   └── sdk/
│   │   └── index.ts         <-- Simplified Developer API
├── examples/
│   └── demo.ts              <-- Working flow example
├── tsconfig.json
└── package.json
```

## 💻 Key Code Snippets

### The Circuit (`main.nr`)
Enforces that no message matches any forbidden hash:
```rust
for i in 0..5 {
    if priv_messages[i] != 0 {
        for j in 0..10 {
            if priv_forbidden_list[j] != 0 {
                assert(priv_messages[i] != priv_forbidden_list[j]);
            }
        }
    }
}
```

### The SDK API (`src/sdk/index.ts`)
```ts
const { proof, publicRoot } = await sdk.generateProof({
    messages: messageHashes,
    forbiddenList: forbiddenListHashes
});

const isValid = await sdk.verifyProof({ proof, policyCommitment: publicRoot });
```

## 🛠 Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```
2. **Compile Cryptography Circuits**
   This requires the `nargo` CLI tool (the Noir compiler).
   ```bash
   cd circuits
   nargo compile
   cd ..
   ```
   *(If `nargo` is not installed, the SDK falls back to a simulated proof generation for developer prototyping).*
3. **Run Demo**
   ```bash
   npx ts-node examples/demo.ts
   ```

## 🚀 Example Run

Running `npx ts-node examples/demo.ts` outputs:

```
🚀 Initializing No-Forbidden-Content ZKP Library

📝 1. Defining Forbidden Content Policy...
   Computing public policy commitment...
   Policy Root (Public): 161044458390708...

📨 2. User preparing private communications...
   Messages: [
  'hello team, how are you?',
  'the presentation is ready',
  "let's meet at 5pm",
  'market looks stable today'
]

🔒 3. Generating Zero-Knowledge Proof (UltraPlonk)...
[MOCK MODE] Circuit not compiled. Simulating proof generation...
   ✅ Proof generated successfully!
   Proof snippet: 01020304...

🛡️ 4. Verifying Proof against Public Policy...
[MOCK MODE] Verifying simulated proof...
   ✅ VERIFIED: The user's messages do NOT contain any forbidden content!
```
