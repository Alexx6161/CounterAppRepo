const STORAGE_KEY = "counter-app-users";

const app = document.querySelector("#app");

const state = {
  users: loadUsers(),
  activeUser: null,
  counter: 0,
};

renderLogin();

function loadUsers() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.users));
}

function normalize(value) {
  return value.trim();
}

function login(username, firstName) {
  const cleanUsername = normalize(username);
  const cleanFirstName = normalize(firstName);

  if (!cleanUsername) {
    return { ok: false, message: "Username is required." };
  }

  if (cleanUsername.toLowerCase() === "admin") {
    state.activeUser = { role: "admin", username: "Admin", firstName: "Admin" };
    renderAdmin();
    return { ok: true };
  }

  const match = state.users.find(
    (user) =>
      user.username.toLowerCase() === cleanUsername.toLowerCase() &&
      user.firstName.toLowerCase() === cleanFirstName.toLowerCase()
  );

  if (!match) {
    return { ok: false, message: "No matching account found." };
  }

  state.activeUser = { role: "user", ...match };
  state.counter = 0;
  renderCounter();
  return { ok: true };
}

function createAccount(username, firstName) {
  const cleanUsername = normalize(username);
  const cleanFirstName = normalize(firstName);

  if (!cleanUsername || !cleanFirstName) {
    return { ok: false, message: "Username and First Name are required." };
  }

  if (cleanUsername.toLowerCase() === "admin") {
    return { ok: false, message: '"Admin" is reserved for admin portal access.' };
  }

  const existing = state.users.some(
    (user) => user.username.toLowerCase() === cleanUsername.toLowerCase()
  );

  if (existing) {
    return { ok: false, message: "Username already exists." };
  }

  state.users.push({ username: cleanUsername, firstName: cleanFirstName });
  saveUsers();
  return { ok: true, message: "Account created. You can now log in." };
}

function renderLogin(message = "", tone = "") {
  document.body.className = "";
  app.innerHTML = `
    <section class="panel">
      <h1>Counter App Login</h1>

      <div>
        <h2>Log In</h2>
        <form id="login-form" class="form-grid">
          <div>
            <label for="login-username">Username</label>
            <input id="login-username" name="username" autocomplete="username" />
          </div>
          <div>
            <label for="login-first-name">First Name</label>
            <input id="login-first-name" name="firstName" autocomplete="given-name" />
          </div>
          <button class="primary" type="submit">Log In</button>
        </form>
      </div>

      <hr />

      <div>
        <h2>Create Account</h2>
        <form id="create-form" class="form-grid">
          <div>
            <label for="create-username">Username</label>
            <input id="create-username" name="username" />
          </div>
          <div>
            <label for="create-first-name">First Name</label>
            <input id="create-first-name" name="firstName" />
          </div>
          <button class="secondary" type="submit">Create Account</button>
        </form>
      </div>

      <p id="status" class="message ${tone}">${message}</p>
    </section>
  `;

  const loginForm = document.querySelector("#login-form");
  const createForm = document.querySelector("#create-form");

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const result = login(formData.get("username"), formData.get("firstName"));
    if (!result.ok) {
      renderLogin(result.message, "error");
    }
  });

  createForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(createForm);
    const result = createAccount(formData.get("username"), formData.get("firstName"));
    renderLogin(result.message, result.ok ? "success" : "error");
  });
}

function renderAdmin() {
  document.body.className = "";

  const userItems = state.users
    .map(
      (user) =>
        `<li><strong>Username:</strong> ${escapeHtml(user.username)} &nbsp;|&nbsp; <strong>First Name:</strong> ${escapeHtml(user.firstName)}</li>`
    )
    .join("");

  app.innerHTML = `
    <section class="panel">
      <h1>Admin Portal</h1>
      <p>All user accounts are listed below.</p>
      <ul class="users-list">
        ${userItems || "<li>No users created yet.</li>"}
      </ul>
      <div class="button-row">
        <button id="logout-admin" class="secondary">Log Out</button>
      </div>
    </section>
  `;

  document.querySelector("#logout-admin").addEventListener("click", () => {
    state.activeUser = null;
    renderLogin();
  });
}

function renderCounter() {
  document.body.className = "counter-screen";
  app.innerHTML = `
    <div class="toolbar">
      <button id="logout-user" class="secondary">Log Out</button>
    </div>
    <section class="counter-wrap">
      <div class="counter-controls">
        <button id="minus" class="counter-btn decrement" aria-label="Decrease count by one">-1</button>
        <p id="counter-value" class="counter-value">${state.counter}</p>
        <button id="plus" class="counter-btn increment" aria-label="Increase count by one">+1</button>
      </div>
    </section>
  `;

  document.querySelector("#plus").addEventListener("click", () => {
    state.counter = Math.min(100, state.counter + 1);
    updateCounterValue();
  });

  document.querySelector("#minus").addEventListener("click", () => {
    state.counter = Math.max(-100, state.counter - 1);
    updateCounterValue();
  });

  document.querySelector("#logout-user").addEventListener("click", () => {
    state.activeUser = null;
    state.counter = 0;
    renderLogin();
  });
}

function updateCounterValue() {
  const valueElement = document.querySelector("#counter-value");
  valueElement.textContent = state.counter;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
