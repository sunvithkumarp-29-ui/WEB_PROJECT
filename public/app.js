const API = "/api";
let token = localStorage.getItem("campusToken");
let currentUser = JSON.parse(localStorage.getItem("campusUser") || "null");
let authMode = "login";

const $ = (id) => document.getElementById(id);
const headers = () => ({
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {})
});

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.style.color = isError ? "#b33d35" : "#28675a";
}

function updateNavigation() {
  $("loginNav").classList.toggle("hidden", !!token);
  $("logoutBtn").classList.toggle("hidden", !token);
  $("loginNav").textContent = token ? "Account" : "Login";
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

async function loadItems() {
  const params = new URLSearchParams();
  if ($("searchInput").value.trim()) params.set("search", $("searchInput").value.trim());
  if ($("categoryFilter").value) params.set("category", $("categoryFilter").value);
  if ($("locationFilter").value.trim()) params.set("location", $("locationFilter").value.trim());
  if ($("typeFilter").value) params.set("type", $("typeFilter").value);
  params.set("sort", $("sortFilter").value);
  try {
    const data = await apiRequest(`/items?${params.toString()}`);
    $("itemCount").textContent = `${data.count} items`;
    $("itemsGrid").innerHTML = data.items.length ? data.items.map((item) => `
      <article class="item-card">
        <div class="item-image">${item.imageUrl ? `<img src="${escapeHTML(item.imageUrl)}" alt="${escapeHTML(item.title)}" onerror="this.parentElement.textContent='⌕'">` : "⌕"}</div>
        <div class="item-info">
          <div class="item-top"><h3>${escapeHTML(item.title)}</h3><span class="tag ${item.listingType}">${escapeHTML(item.listingType)}</span></div>
          <p>${escapeHTML(item.description)}</p>
          <p>⌖ ${escapeHTML(item.location)} · ${escapeHTML(item.category)}</p>
          <div class="item-meta">${new Date(item.itemDate).toLocaleDateString()} · Posted by ${escapeHTML(item.owner?.name || "Campus user")}</div>
          ${token && item.owner?._id !== currentUser?.id ? `<button class="button button-outline" onclick="submitClaim('${item._id}')">Submit a claim</button>` : ""}
        </div>
      </article>`).join("") : `<p class="muted">No matching items. Try changing your filters.</p>`;
  } catch (error) {
    $("itemsGrid").innerHTML = `<p class="muted">${escapeHTML(error.message)}</p>`;
  }
}

async function submitClaim(itemId) {
  const message = prompt("Tell the owner why you believe this item belongs to you:");
  if (!message) return;
  try {
    await apiRequest("/claims", { method: "POST", body: JSON.stringify({ itemId, message }) });
    alert("Claim submitted successfully.");
    loadDashboard();
  } catch (error) { alert(error.message); }
}

$("itemForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!token) {
    showMessage($("itemMessage"), "Please login before submitting an item.", true);
    $("authSection").scrollIntoView();
    return;
  }
  const form = new FormData(event.target);
  const body = Object.fromEntries(form.entries());
  try {
    await apiRequest("/items", { method: "POST", body: JSON.stringify(body) });
    event.target.reset();
    showMessage($("itemMessage"), "Your item report has been submitted.");
    loadItems();
    loadDashboard();
  } catch (error) { showMessage($("itemMessage"), error.message, true); }
});

$("authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.target).entries());
  try {
    const data = await apiRequest(`/auth/${authMode === "login" ? "login" : "register"}`, {
      method: "POST", body: JSON.stringify(body)
    });
    token = data.token;
    currentUser = data.user;
    localStorage.setItem("campusToken", token);
    localStorage.setItem("campusUser", JSON.stringify(currentUser));
    showMessage($("authMessage"), data.message);
    updateNavigation();
    loadItems();
    loadDashboard();
  } catch (error) { showMessage($("authMessage"), error.message, true); }
});

function setAuthMode(mode) {
  authMode = mode;
  $("showLogin").classList.toggle("active", mode === "login");
  $("showRegister").classList.toggle("active", mode === "register");
  $("nameLabel").classList.toggle("hidden", mode === "login");
  $("authSubmit").textContent = mode === "login" ? "Login" : "Create account";
  $("authForm").elements.name.required = mode === "register";
  $("authMessage").textContent = "";
}
$("showLogin").addEventListener("click", () => setAuthMode("login"));
$("showRegister").addEventListener("click", () => setAuthMode("register"));
$("loginNav").addEventListener("click", () => $("authSection").scrollIntoView());
$("logoutBtn").addEventListener("click", () => {
  token = null; currentUser = null;
  localStorage.removeItem("campusToken"); localStorage.removeItem("campusUser");
  updateNavigation(); loadItems(); loadDashboard();
});

async function loadDashboard() {
  if (!token) {
    $("dashboardContent").innerHTML = '<p class="muted">Login to view your reports and claims.</p>';
    return;
  }
  try {
    const [itemsData, claimsData] = await Promise.all([
      apiRequest("/items/user/mine"), apiRequest("/claims/mine")
    ]);
    let html = `<p class="muted">Signed in as ${escapeHTML(currentUser?.name || "student")}.</p><h3>My item reports (${itemsData.count})</h3>`;
    html += itemsData.items.length ? itemsData.items.map((item) => `<div class="dashboard-row"><span>${escapeHTML(item.title)} · ${escapeHTML(item.listingType)}</span><strong>${escapeHTML(item.status)}</strong></div>`).join("") : '<p class="muted">No reports submitted yet.</p>';
    html += `<h3 style="margin-top:25px">My claims (${claimsData.claims.length})</h3>`;
    html += claimsData.claims.length ? claimsData.claims.map((claim) => `<div class="dashboard-row"><span>${escapeHTML(claim.item?.title || "Item")}</span><strong>${escapeHTML(claim.status)}</strong></div>`).join("") : '<p class="muted">No claims submitted yet.</p>';
    if (currentUser?.role === "admin") {
      const adminData = await apiRequest("/admin/dashboard");
      const s = adminData.statistics;
      html += `<h3 style="margin-top:25px">Admin statistics</h3><div class="dashboard-row">Users: ${s.users} · Items: ${s.items} · Claims: ${s.claims} · Open items: ${s.openItems} · Pending claims: ${s.pendingClaims}</div>`;
    }
    $("dashboardContent").innerHTML = html;
  } catch (error) {
    $("dashboardContent").innerHTML = `<p class="muted">${escapeHTML(error.message)}. Please login again.</p>`;
  }
}

$("searchBtn").addEventListener("click", loadItems);
$("sortFilter").addEventListener("change", loadItems);
$("refreshDashboard").addEventListener("click", loadDashboard);

updateNavigation();
loadItems();
loadDashboard();
