// Sample result data (later replace with backend/blockchain data)
const results = [
  { name: "Candidate A", party: "Party X", votes: 45 },
  { name: "Candidate B", party: "Party Y", votes: 30 },
  { name: "Candidate C", party: "Party Z", votes: 25 }
];

function loadResults() {
  const table = document.getElementById("resultTable");
  const winnerText = document.getElementById("winner");

  let maxVotes = 0;
  let winner = "";

  results.forEach(candidate => {
    table.innerHTML += `
      <tr>
        <td>${candidate.name}</td>
        <td>${candidate.party}</td>
        <td>${candidate.votes}</td>
      </tr>
    `;

    if (candidate.votes > maxVotes) {
      maxVotes = candidate.votes;
      winner = candidate.name;
    }
  });

  winnerText.innerText = "Winner: " + winner;
}

loadResults();
document.addEventListener("DOMContentLoaded", () => {
    fetchResults();
});

async function fetchResults() {
    const tableBody = document.getElementById("resultTable");
    const winnerText = document.getElementById("winner");

    try {
        const response = await fetch('/api/candidates');
        const candidates = await response.json();

        // 1. Sort candidates by votes in descending order (highest first)
        candidates.sort((a, b) => b.votes - a.votes);

        tableBody.innerHTML = ""; // Clear the table

        if (candidates.length === 0) {
            tableBody.innerHTML = "<tr><td colspan='3'>No results available.</td></tr>";
            return;
        }

        // 2. Populate the table
        candidates.forEach(candidate => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${candidate.name}</td>
                <td>${candidate.party}</td>
                <td><strong>${candidate.votes}</strong></td>
            `;
            tableBody.appendChild(row);
        });

        // 3. Determine and display the winner
        const topCandidate = candidates[0];
        
        // Handle cases where multiple people might have the same top score (Tie)
        const isTie = candidates.length > 1 && topCandidate.votes === candidates[1].votes && topCandidate.votes > 0;

        if (isTie) {
            winnerText.textContent = "Current Status: It's a Tie!";
            winnerText.style.color = "orange";
        } else if (topCandidate.votes > 0) {
            winnerText.textContent = `Winner: ${topCandidate.name} (${topCandidate.party})`;
            winnerText.style.color = "#2ecc71"; // Green
        } else {
            winnerText.textContent = "No votes cast yet.";
        }

    } catch (error) {
        console.error("Error fetching results:", error);
        tableBody.innerHTML = "<tr><td colspan='3'>Failed to load results.</td></tr>";
    }
}