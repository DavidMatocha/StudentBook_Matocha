document.addEventListener("DOMContentLoaded", async () => {
  const currentUser = await getCurrentUser();
  buildNav(currentUser);

  const userId = window.location.pathname.split("/").pop();
  const response = await apiFetch(`/api/users/${userId}`);
  if (!response) return;
  const data = await response.json();

  const profile = document.getElementById("user-profile");
  profile.innerHTML = "";
  profile.appendChild(createAvatar(data.user.photo, `${data.user.first_name} ${data.user.last_name}`));

  const heading = document.createElement("h2");
  heading.textContent = `${data.user.first_name} ${data.user.last_name}`;

  const meta = document.createElement("p");
  meta.className = "muted";
  meta.textContent = `Username: ${data.user.username} · Věk: ${data.user.age} · Pohlaví: ${data.user.gender} · Počet příspěvků: ${data.user.post_count}`;
  profile.append(heading, meta);

  const renderPosts = (containerId, posts, emptyText) => {
    const container = document.getElementById(containerId);
    container.innerHTML = "";

    if (posts.length === 0) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = emptyText;
      container.appendChild(empty);
      return;
    }

    posts.forEach((post) => {
      container.appendChild(
        createPostCard(post, currentUser, () => window.location.reload())
      );
    });
  };

  renderPosts("own-posts", data.own_posts, "Uživatel zatím nepřidal žádné příspěvky.");
  renderPosts(
    "related-posts",
    data.related_posts,
    "Uživatel zatím nikde nelajkoval ani nekomentoval."
  );
});
