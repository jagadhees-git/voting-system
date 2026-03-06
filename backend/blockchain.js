const crypto = require('crypto');

let blockchain = [];

// Get last block hash
function getLastHash() {
    if (blockchain.length === 0) return "GENESIS";
    return blockchain[blockchain.length - 1].hash;
}

// Add a new vote block
function addVoteBlock(userId, candidateName) {
    const timestamp = new Date().toISOString();
    const prevHash = getLastHash();

    const hash = crypto
        .createHash('sha256')
        .update(userId + candidateName + timestamp + prevHash)
        .digest('hex');

    const block = {
        index: blockchain.length + 1,
        userId,
        candidateName,
        timestamp,
        prevHash,
        hash
    };

    blockchain.push(block);
    return block;
}

// Optional: view blockchain
function getBlockchain() {
    return blockchain;
}

module.exports = { addVoteBlock, getBlockchain };
