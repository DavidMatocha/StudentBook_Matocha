document.addEventListener("DOMContentLoaded", () => {
  buildNav(null);

  const form = document.getElementById("login-form");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage("login-message", data.message, true);
      return;
    }

    window.location.href = "/wall";
  });
});
