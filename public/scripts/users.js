document.addEventListener("DOMContentLoaded", async () => {
  const currentUser = await getCurrentUser();
  buildNav(currentUser);

  const response = await apiFetch("/api/users");
  if (!response) return;
  const users = await response.json();

  const list = document.getElementById("users-list");
  list.innerHTML = "";

  users.forEach((user) => {
    const card = document.createElement("a");
    card.className = "user-card";
    card.href = `/users/${user.id}`;
    card.appendChild(createAvatar(user.photo, `${user.first_name} ${user.last_name}`));

    const title = document.createElement("h3");
    title.textContent = `${user.first_name} ${user.last_name}`;

    const meta = document.createElement("p");
    meta.className = "muted";
    meta.textContent = `${user.username} · Příspěvky: ${user.post_count}`;

    card.append(title, meta);
    list.appendChild(card);
  });
});
