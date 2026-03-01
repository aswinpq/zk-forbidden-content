// src/core/crypto.ts
import { ethers } from 'ethers';

/**
 * Computes a hash commitment of an array of BigInts.
 * (In a native ZK circuit we use Poseidon, but for this TS Mock we use keccak)
 */
export async function computePolicyCommitment(forbiddenList: bigint[]): Promise<bigint> {
    let currentState = 0n;

    for (const item of forbiddenList) {
        const hashHex = ethers.keccak256(
            ethers.AbiCoder.defaultAbiCoder().encode(['uint256', 'uint256'], [currentState, item])
        );
        currentState = BigInt(hashHex) % 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
    }

    return currentState;
}
