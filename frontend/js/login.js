async function login() {
    const role = document.getElementById("role").value;
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");

    // 1. Basic Validation
    if (!role || !username || !password) {
        message.style.color = "red";
        message.textContent = "Please fill in all fields.";
        return;
}

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, role })
        });

        const data = await response.json();

        // 2. ONLY redirect if the server says success is TRUE
        if (data.success) {
            message.style.color = "green";
            message.textContent = "Login successful! Redirecting...";
            
            // Store user session info
            localStorage.setItem('user', JSON.stringify(data.user));

            // Redirect based on role after a short delay
            setTimeout(() => {
                if (data.user.role === "admin") {
                    window.location.href = "admin-dashboard.html";
                } else {
                    window.location.href = "voting.html";
                }
            }, 1000);
        } else {
            // 3. If success is false, show error and STOP
            message.style.color = "red";
            message.textContent = data.message || "Login failed.";
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        message.style.color = "red";
        message.textContent = "Cannot connect to server.";
    }
}