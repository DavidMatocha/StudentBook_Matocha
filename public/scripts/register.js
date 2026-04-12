document.addEventListener("DOMContentLoaded", () => {
  buildNav(null);

  const form = document.getElementById("register-form");
  const ageInput = document.getElementById("age-input");

  ageInput.addEventListener("input", () => {
    ageInput.setCustomValidity(
      Number(ageInput.value) < 13 ? "Uživatel musí mít alespoň 13 let." : ""
    );
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (Number(ageInput.value) < 13) {
      setMessage("register-message", "Uživatel musí mít alespoň 13 let.", true);
      return;
    }

    const response = await fetch("/api/auth/register", {
      method: "POST",
      body: new FormData(form)
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage("register-message", data.message, true);
      return;
    }

    setMessage("register-message", data.message);
    form.reset();

    setTimeout(() => {
      window.location.href = "/login";
    }, 1000);
  });
});
