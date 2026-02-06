let candidates = [];

function addCandidate() {
  const name = document.getElementById("candidateName").value;
  const party = document.getElementById("partyName").value;
  const message = document.getElementById("message");

  if (name === "" || party === "") {
    message.innerText = "Please fill all fields";
    return;
  }

  candidates.push({ name, party });
  message.innerText = "Candidate added successfully";

  document.getElementById("candidateName").value = "";
  document.getElementById("partyName").value = "";

  displayCandidates();
}

function displayCandidates() {
  const table = document.getElementById("candidateTable");
  table.innerHTML = "";

  candidates.forEach((candidate, index) => {
    table.innerHTML += `
      <tr>
        <td>${candidate.name}</td>
        <td>${candidate.party}</td>
        <td>
          <button class="delete" onclick="deleteCandidate(${index})">Delete</button>
        </td>
      </tr>
    `;
  });
}

function deleteCandidate(index) {
  candidates.splice(index, 1);
  displayCandidates();
}
document.addEventListener("DOMContentLoaded", () => {
    fetchCandidates();
});

// 1. ADD NEW CANDIDATE
async function addCandidate() {
    const name = document.getElementById("candidateName").value;
    const party = document.getElementById("partyName").value;
    const message = document.getElementById("message");

    if (!name || !party) {
        message.style.color = "red";
        message.textContent = "Please fill in all fields.";
        return;
    }

    try {
        const response = await fetch('/api/candidates', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, party })
        });

        const data = await response.json();

        if (data.success) {
            message.style.color = "green";
            message.textContent = data.message;
            // Clear inputs
            document.getElementById("candidateName").value = "";
            document.getElementById("partyName").value = "";
            // Refresh list
            fetchCandidates();
        } else {
            message.style.color = "red";
            message.textContent = data.message;
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

// 2. FETCH AND DISPLAY CANDIDATES
async function fetchCandidates() {
    const tableBody = document.getElementById("candidateTable");
    
    try {
        const response = await fetch('/api/candidates');
        const candidates = await response.json();

        tableBody.innerHTML = ""; // Clear existing rows

        candidates.forEach(candidate => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${candidate.name}</td>
                <td>${candidate.party}</td>
                <td>
                    <button class="reject" onclick="deleteCandidate(${candidate.id})">Remove</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        console.error("Error fetching candidates:", error);
    }
}

// 3. DELETE CANDIDATE
async function deleteCandidate(id) {
    if (!confirm("Are you sure you want to remove this candidate?")) return;

    try {
        const response = await fetch(`/api/candidates/${id}`, {
            method: 'DELETE'
        });
        const data = await response.json();

        if (data.success) {
            alert(data.message);
            fetchCandidates(); // Refresh list
        }
    } catch (error) {
        console.error("Error deleting candidate:", error);
    }
}