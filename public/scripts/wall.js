document.addEventListener("DOMContentLoaded", async () => {
  const currentUser = await getCurrentUser();
  buildNav(currentUser);

  const postsList = document.getElementById("posts-list");
  const form = document.getElementById("post-form");

  async function loadPosts() {
    const response = await apiFetch("/api/posts");
    if (!response) return;
    const posts = await response.json();
    postsList.innerHTML = "";

    if (posts.length === 0) {
      const empty = document.createElement("p");
      empty.className = "panel";
      empty.textContent = "Na zdi zatím nejsou žádné příspěvky.";
      postsList.appendChild(empty);
      return;
    }

    posts.forEach((post) => {
      postsList.appendChild(createPostCard(post, currentUser, loadPosts));
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const response = await apiFetch("/api/posts", {
      method: "POST",
      body: new FormData(form)
    });

    if (!response) return;
    const data = await response.json();

    if (!response.ok) {
      setMessage("post-message", data.message, true);
      return;
    }

    setMessage("post-message", data.message);
    form.reset();
    await loadPosts();
  });

  await loadPosts();
});
