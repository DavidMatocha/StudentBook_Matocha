const defaultAvatar =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="24" fill="#d7e6f5"/>
      <circle cx="60" cy="44" r="22" fill="#6b8baa"/>
      <path d="M24 102c8-20 24-30 36-30s28 10 36 30" fill="#6b8baa"/>
    </svg>
  `);

async function apiFetch(url, options = {}) {
  const response = await fetch(url, options);

  if (response.status === 401) {
    window.location.href = "/login";
    return null;
  }

  return response;
}

async function getCurrentUser() {
  const response = await apiFetch("/api/auth/me");
  if (!response || !response.ok) return null;
  const data = await response.json();
  return data.user;
}

function buildNav(user) {
  const nav = document.getElementById("main-nav");
  if (!nav) return;

  nav.innerHTML = "";

  const links = user
    ? [
        { href: "/wall", label: "Zeď" },
        { href: "/users", label: "Uživatelé" }
      ]
    : [
        { href: "/login", label: "Přihlášení" },
        { href: "/register", label: "Registrace" }
      ];

  links.forEach((item) => {
    const link = document.createElement("a");
    link.href = item.href;
    link.textContent = item.label;
    nav.appendChild(link);
  });

  if (user) {
    const badge = document.createElement("span");
    badge.className = "user-chip";
    badge.textContent = `${user.first_name} ${user.last_name}`;
    nav.appendChild(badge);

    const logout = document.createElement("button");
    logout.type = "button";
    logout.textContent = "Odhlásit";
    logout.addEventListener("click", async () => {
      await apiFetch("/api/auth/logout");
      window.location.href = "/login";
    });
    nav.appendChild(logout);
  }
}

function setMessage(targetId, message, isError = false) {
  const target = document.getElementById(targetId);
  if (!target) return;
  target.textContent = message;
  target.classList.toggle("error", isError);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("cs-CZ", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function createAvatar(photo, label) {
  const image = document.createElement("img");
  image.className = "avatar";
  image.src = photo || defaultAvatar;
  image.alt = label;
  return image;
}

function createPostCard(post, currentUser, refreshHandler) {
  const card = document.createElement("article");
  card.className = "post-card panel";

  const authorRow = document.createElement("div");
  authorRow.className = "author-row";
  authorRow.appendChild(createAvatar(post.photo, `${post.first_name} ${post.last_name}`));

  const authorMeta = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = post.title;
  const byline = document.createElement("p");
  byline.className = "muted";
  byline.textContent = `${post.first_name} ${post.last_name} · ${formatDate(post.created_at)}`;
  authorMeta.append(heading, byline);
  authorRow.appendChild(authorMeta);
  card.appendChild(authorRow);

  const content = document.createElement("p");
  content.textContent = post.content;
  card.appendChild(content);

  if (post.image) {
    const image = document.createElement("img");
    image.className = "post-image";
    image.src = post.image;
    image.alt = post.title;
    card.appendChild(image);
  }

  const actions = document.createElement("div");
  actions.className = "post-actions";

  const likeButton = document.createElement("button");
  likeButton.type = "button";
  likeButton.textContent = post.liked_by_current_user
    ? `Odebrat like (${post.like_count})`
    : `Like (${post.like_count})`;
  likeButton.addEventListener("click", async () => {
    await apiFetch(`/api/posts/${post.id}/likes`, { method: "POST" });
    await refreshHandler();
  });
  actions.appendChild(likeButton);

  const likesToggle = document.createElement("button");
  likesToggle.type = "button";
  likesToggle.textContent = "Kdo lajkoval";
  actions.appendChild(likesToggle);

  if (currentUser && currentUser.id === post.user_id) {
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Upravit";
    editButton.addEventListener("click", async () => {
      const nextTitle = window.prompt("Nový nadpis:", post.title);
      if (!nextTitle) return;
      const nextContent = window.prompt("Nový obsah:", post.content);
      if (!nextContent) return;

      await apiFetch(`/api/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: nextTitle, content: nextContent })
      });
      await refreshHandler();
    });
    actions.appendChild(editButton);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Smazat";
    deleteButton.addEventListener("click", async () => {
      if (!window.confirm("Opravdu chceš příspěvek smazat?")) return;
      await apiFetch(`/api/posts/${post.id}`, { method: "DELETE" });
      await refreshHandler();
    });
    actions.appendChild(deleteButton);
  }

  card.appendChild(actions);

  const likesList = document.createElement("div");
  likesList.className = "likes-list hidden";
  if (post.liked_users.length === 0) {
    likesList.textContent = "Zatím žádné lajky.";
  } else {
    post.liked_users.forEach((like) => {
      const item = document.createElement("p");
      item.className = "muted";
      item.textContent = `${like.first_name} ${like.last_name} · ${formatDate(like.created_at)}`;
      likesList.appendChild(item);
    });
  }
  likesToggle.addEventListener("click", () => likesList.classList.toggle("hidden"));
  card.appendChild(likesList);

  const commentsTitle = document.createElement("h4");
  commentsTitle.textContent = "Komentáře";
  card.appendChild(commentsTitle);

  const commentsList = document.createElement("div");
  commentsList.className = "feed";
  if (post.comments.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "Zatím žádné komentáře.";
    commentsList.appendChild(empty);
  } else {
    post.comments.forEach((comment) => {
      const item = document.createElement("div");
      item.className = "comment-card";
      item.appendChild(
        createAvatar(comment.photo, `${comment.first_name} ${comment.last_name}`)
      );

      const body = document.createElement("div");
      const meta = document.createElement("p");
      meta.className = "muted";
      meta.textContent = `${comment.first_name} ${comment.last_name} · ${formatDate(comment.created_at)}`;
      const text = document.createElement("p");
      text.textContent = comment.content;
      body.append(meta, text);
      item.appendChild(body);
      commentsList.appendChild(item);
    });
  }
  card.appendChild(commentsList);

  const commentForm = document.createElement("form");
  commentForm.className = "inline-form";

  const input = document.createElement("input");
  input.type = "text";
  input.name = "content";
  input.placeholder = "Napiš komentář";
  input.required = true;

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.textContent = "Přidat komentář";

  commentForm.append(input, submit);
  commentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await apiFetch(`/api/posts/${post.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: input.value })
    });
    await refreshHandler();
  });
  card.appendChild(commentForm);

  return card;
}
