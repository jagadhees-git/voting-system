async function register() {
    const fullname = document.getElementById("fullname").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const rollno = document.getElementById("rollno").value.trim();
    const Department = document.getElementById("Department").value.trim();
    // const class_name = document.getElementById("class").value.trim();
    // const batch = document.getElementById("batch").value.trim();
    const contact = document.getElementById("contact").value.trim();
    // const dob = document.getElementById("dob").value;
    // const gender = document.getElementById("gender").value;

    const message = document.getElementById("message");

    // 🔹 Basic validation
    if (
        !fullname || !email || !password || !confirmPassword ||
        !rollno || !Department || 
        !contact 
    ) {
        message.style.color = "red";
        message.textContent = "Please fill all required fields.";
        return;
    }

    if (password !== confirmPassword) {
        message.style.color = "red";
        message.textContent = "Passwords do not match.";
        return;
    }

    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fullname,
                email,
                password,
                confirmPassword,
                rollno,
                Department,


                contact,


            })
        });

        const data = await response.json();

        if (data.success) {
            message.style.color = "green";
            message.textContent = "Registration successful! Redirecting to login...";

            // ✅ Redirect to login page after 2 seconds
            setTimeout(() => {
                window.location.href = "login.html";
            }, 2000);

        } else {
            message.style.color = "red";
            message.textContent = data.message || "Registration failed.";
        }

    } catch (error) {
        console.error("Registration Error:", error);
        message.style.color = "red";
        message.textContent = "Cannot connect to server.";
    }
}
