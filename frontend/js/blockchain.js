console.log("🟢 blockchain.js loaded");

const crypto = require('crypto');

// 🔹 Blockchain stored in memory (GLOBAL)
const blockchain = [];

// 🔹 Create Genesis Block ONCE
function createGenesisBlock() {
  const genesis = {
    index: 0,
    userId: null,
    candidateName: "GENESIS",
    timestamp: new Date().toISOString(),
    prevHash: "0",
    hash: "GENESIS"
  };
  blockchain.push(genesis);
}

// 🔹 Hash function 
function calculateHash(block) {
  return crypto
    .createHash('sha256')
    .update(
      block.index +
      block.userId +
      block.candidateName +
      block.timestamp +
      block.prevHash
    )
    .digest('hex');
}

// 🔹 Add vote block
function addVoteBlock(userId, candidateName) {

  if (blockchain.length === 0) {
    createGenesisBlock();
  }

  console.log("🧱 Blockchain BEFORE:", blockchain.length);

  const prevBlock = blockchain[blockchain.length - 1];

  const newBlock = {
    index: blockchain.length,
    userId,
    candidateName,
    timestamp: new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }),
    prevHash: prevBlock.hash
  };

  newBlock.hash = calculateHash(newBlock);
  blockchain.push(newBlock);

  return newBlock;
}

// 🔹 Read blockchain
function getBlockchain() {
  return blockchain;
}

// 🔐 NEW: Verify entire blockchain
function verifyBlockchain() {

  for (let i = 1; i < blockchain.length; i++) {

    const currentBlock = blockchain[i];
    const previousBlock = blockchain[i - 1];

    // 1️⃣ Recalculate hash
    const recalculatedHash = calculateHash(currentBlock);

    if (currentBlock.hash !== recalculatedHash) {
      return false; // Hash mismatch
    }

    // 2️⃣ Check chain linking
    if (currentBlock.prevHash !== previousBlock.hash) {
      return false; // Chain broken
    }
  }

  return true; // Blockchain valid
}

module.exports = {
  addVoteBlock,
  getBlockchain,
  verifyBlockchain   // 🔹 Export added
};