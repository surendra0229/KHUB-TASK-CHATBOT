// ─── Login ────────────────────────────────────────────────────────────────────

const form = document.getElementById("loginForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  // Note: password is NOT trimmed — spaces are valid password characters
  const password = document.getElementById("password").value;

  if (!email || !password) {
    message.textContent = "Please fill in all fields.";
    return;
  }

  const submitBtn = form.querySelector("button[type='submit']");
  submitBtn.disabled = true;
  submitBtn.textContent = "Logging in...";

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (data.success) {
      // Store token and user once — no duplicates
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "index.html";
    } else {
      message.textContent = data.message || "Login failed. Please try again.";
    }
  } catch (error) {
    console.error("Login error:", error);
    message.textContent = "Unable to connect to the server. Please try again.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Login";
  }
});