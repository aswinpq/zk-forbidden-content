use dep::std;

// Hashes an array using Poseidon hash sequentially
fn compute_policy_commitment(forbidden_list: [Field; 10]) -> Field {
    let mut state = 0;
    for i in 0..10 {
        state = std::hash::poseidon::bn254::hash_2([state, forbidden_list[i]]);
    }
    state
}

fn main(
    pub_policy_commitment: pub Field,
    priv_messages: [Field; 5],
    priv_forbidden_list: [Field; 10]
) {
    // 1. Verify policy commitment
    let computed_commitment = compute_policy_commitment(priv_forbidden_list);
    assert(computed_commitment == pub_policy_commitment);

    // 2. Ensure no messages are in the forbidden list
    for i in 0..5 {
        if priv_messages[i] != 0 {
            for j in 0..10 {
                if priv_forbidden_list[j] != 0 {
                    assert(priv_messages[i] != priv_forbidden_list[j]);
                }
            }
        }
    }
}
