// ─── Register ─────────────────────────────────────────────────────────────────

const form = document.getElementById("registerForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  // Note: password is NOT trimmed — spaces are valid password characters
  const password = document.getElementById("password").value;

  if (!username || !email || !password) {
    message.textContent = "Please fill in all fields.";
    return;
  }

  const submitBtn = form.querySelector("button[type='submit']");
  submitBtn.disabled = true;
  submitBtn.textContent = "Creating account...";

  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await response.json();

    if (data.success) {
      // Show success inline — no blocking alert()
      message.style.color = "#166534";
      message.textContent = "Account created! Redirecting to login...";
      setTimeout(() => {
        window.location.href = "login.html";
      }, 1200);
    } else {
      message.style.color = "";
      message.textContent = data.message || "Registration failed. Please try again.";
    }
  } catch (error) {
    console.error("Register error:", error);
    message.style.color = "";
    message.textContent = "Unable to connect to the server. Please try again.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Register";
  }
});