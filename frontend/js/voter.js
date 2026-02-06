/*************************************************
 * 🔒 SESSION PROTECTION (BLOCK UNAUTHORIZED ACCESS)
 *************************************************/
if (!localStorage.getItem("user")) {
    window.location.replace("login.html");
}

/*************************************************
 * ⏱ AUTO LOGOUT AFTER 2 MINUTES OF INACTIVITY
 *************************************************/
let inactivityTimer;

function resetInactivityTimer() {
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
        logoutUser("Session expired due to inactivity.");
    }, 2 * 60 * 1000); // 2 minutes
}

// Listen for user activity
["click", "mousemove", "keydown", "scroll"].forEach(event => {
    document.addEventListener(event, resetInactivityTimer);
});

// Start timer on page load
resetInactivityTimer();

/*************************************************
 * 🔴 LOGOUT FUNCTION (USED EVERYWHERE)
 *************************************************/
function logoutUser(message) {
    localStorage.removeItem("user");
    alert(message);

    // Prevent back navigation
    window.location.replace("login.html");
}

/*************************************************
 * ⬅️ BLOCK BACK BUTTON COMPLETELY
 *************************************************/
window.history.pushState(null, null, window.location.href);
window.onpopstate = function () {
    window.history.pushState(null, null, window.location.href);
};

/*************************************************
 * 📥 LOAD CANDIDATES ON PAGE LOAD
 *************************************************/
document.addEventListener("DOMContentLoaded", () => {
    loadCandidates();
});

async function loadCandidates() {
    const voteForm = document.getElementById("voteForm");

    try {
        const response = await fetch('/api/candidates');
        const candidates = await response.json();

        voteForm.innerHTML = "";

        if (candidates.length === 0) {
            voteForm.innerHTML = "<p>No candidates available.</p>";
            return;
        }

        candidates.forEach(candidate => {
            const div = document.createElement("div");
            div.className = "candidate";
            div.innerHTML = `
                <input type="radio" name="vote" value="${candidate.name}" id="cand-${candidate.id}">
                <label for="cand-${candidate.id}">
                    ${candidate.name} (${candidate.party})
                </label>
            `;
            voteForm.appendChild(div);
        });

        const btn = document.createElement("button");
        btn.type = "button";
        btn.innerText = "Submit Vote";
        btn.onclick = submitVote;
        voteForm.appendChild(btn);

    } catch (error) {
        console.error("Error loading candidates:", error);
    }
}

/*************************************************
 * 🗳 SUBMIT VOTE & AUTO LOGOUT
 *************************************************/
async function submitVote() {
    const selectedCandidate = document.querySelector('input[name="vote"]:checked');
    const message = document.getElementById("message");

    if (!selectedCandidate) {
        message.style.color = "red";
        message.textContent = "Please select a candidate first!";
        return;
    }

    // ✅ GET USER FROM LOCAL STORAGE
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user || !user.id) {
        message.style.color = "red";
        message.textContent = "Session expired. Please login again.";
        return;
    }

    try {
        const response = await fetch('/api/vote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                candidateName: selectedCandidate.value,
                userId: user.id   // 🔴 THIS WAS MISSING / WRONG
            })
        });

        const data = await response.json();

        if (data.success) {
            message.style.color = "green";
            message.textContent = "✅ Vote cast successfully. Logging out...";

            localStorage.removeItem("user");

            setTimeout(() => {
                window.location.href = "login.html";
            }, 2000);
        } else {
            message.style.color = "red";
            message.textContent = data.message;
        }

    } catch (error) {
        message.style.color = "red";
        message.textContent = "Failed to connect to server.";
    }
}

