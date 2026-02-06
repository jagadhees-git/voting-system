// UI-only demo actions
document.querySelectorAll(".approve").forEach(btn => {
  btn.onclick = () => alert("User approved (UI only)");
});

document.querySelectorAll(".reject").forEach(btn => {
  btn.onclick = () => alert("User rejected (UI only)");
});
document.addEventListener("DOMContentLoaded", () => {
    loadPendingUsers();
    loadStats();
});

// Fetch stats for the cards
async function loadStats() {
    const response = await fetch('/api/admin/stats');
    const data = await response.json();
    console.log(data.votedCandidates);
    // Update the UI cards (Ensure these IDs exist in your HTML)
    document.querySelectorAll('.card p')[0].innerText = data.totalVoters;
    document.querySelectorAll('.card p')[1].innerText = data.totalCandidates;
    document.querySelectorAll('.card p')[2].innerText = data.votedCandidates;
}

// Fetch pending users and build the table
async function loadPendingUsers() {
    const table = document.querySelector("table");
    const response = await fetch('/api/admin/pending-users');
    const users = await response.json();

    // Clear existing rows except header
    table.innerHTML = `
        <tr>
            <th>Name</th>
            <th>Roll No</th>
            <th>Action</th>
        </tr>`;

    users.forEach(user => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${user.fullname}</td>
            <td>${user.rollno}</td>
            <td>
                <button class="approve" onclick="updateStatus(${user.id}, 'approved')">Approve</button>
                <button class="reject" onclick="updateStatus(${user.id}, 'rejected')">Reject</button>
            </td>
        `;
        table.appendChild(row);
    });
}

// Send approval/rejection to backend
async function updateStatus(userId, status) {
    const response = await fetch('/api/admin/update-user-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status })
    });

    const result = await response.json();
    if (result.success) {
        alert(result.message);
        loadPendingUsers(); // Refresh the list
        loadStats();        // Refresh stats
    }
}