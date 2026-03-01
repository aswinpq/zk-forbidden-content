import { CircuitProver } from '../prover';
import { CircuitVerifier } from '../verifier';
import { computePolicyCommitment } from '../core/crypto';

export class SDK {
    private prover: CircuitProver;
    private verifier: CircuitVerifier;

    constructor() {
        this.prover = new CircuitProver();
        this.verifier = new CircuitVerifier();
    }

    /**
     * Helper to compute policy root
     */
    async computePolicy(forbiddenList: bigint[]): Promise<bigint> {
        return await computePolicyCommitment(forbiddenList);
    }

    /**
     * Generates a proof that no messages are in the forbidden list.
     */
    async generateProof(params: { messages: bigint[], forbiddenList: bigint[] }) {
        const pubRoot = await this.computePolicy(params.forbiddenList);
        const proof = await this.prover.proveCleanMessages(pubRoot, params.messages, params.forbiddenList);
        return {
            proof,
            publicRoot: pubRoot
        };
    }

    /**
     * Verifies the proof using the public root
     */
    async verifyProof(params: { proof: any, policyCommitment: bigint }): Promise<boolean> {
        return await this.verifier.verify(params.proof);
    }
}
