// ---------- Data ----------
const CATEGORIES = ["Electronics", "Books", "ID/Cards", "Clothing", "Keys", "Other"];
const LOCATIONS = ["Library", "Canteen", "Main Block", "Sports Ground", "Other"];

// Load saved items. Older saves used "Lost"/"Found" and had no category, so tidy them up.
let items = (JSON.parse(localStorage.getItem("campusItems")) || []).map(i => ({
    ...i,
    type: (i.type || "lost").toLowerCase(),
    category: i.category || "Other"
}));

function saveItems() {
    localStorage.setItem("campusItems", JSON.stringify(items));
}

// ---------- Helpers ----------
function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
}

function optionsHTML(list) {
    return list.map(v => `<option>${v}</option>`).join("");
}

function showIn(html) {
    const content = document.getElementById("content");
    content.innerHTML = html;
    content.scrollIntoView({ behavior: "smooth" });
}

function refresh() {
    renderOrbit();
    showItems();
}

// ---------- Report forms ----------
function formHTML(kind) {
    const isLost = kind === "lost";
    const verb = isLost ? "Lost" : "Found";
    const where = isLost ? "Where did you lose it?" : "Where did you find it?";

    return `
        <div class="form-container">
            <h2>Report a ${verb} Item</h2>

            <form id="${kind}Form" onsubmit="submit${verb}Item(event)">
                <input type="text" id="${kind}Name" placeholder="Item Name" required>

                <select id="${kind}Category" required>
                    <option value="" disabled selected>Choose a category</option>
                    ${optionsHTML(CATEGORIES)}
                </select>

                <textarea id="${kind}Description" placeholder="Description" required></textarea>

                <select id="${kind}Location" required>
                    <option value="" disabled selected>${where}</option>
                    ${optionsHTML(LOCATIONS)}
                </select>

                <input type="date" id="${kind}Date" required>

                <input type="text" id="${kind}Contact" placeholder="Your Contact Details" required>

                <button type="submit">Submit ${verb} Report</button>
            </form>
        </div>`;
}

function showLostForm() {
    showIn(formHTML("lost"));
}

function showFoundForm() {
    showIn(formHTML("found"));
}

function submitItem(kind, event) {
    event.preventDefault();
    const field = name => document.getElementById(kind + name).value.trim();

    items.push({
        id: Date.now(),
        type: kind,
        name: field("Name"),
        category: field("Category"),
        description: field("Description"),
        location: field("Location"),
        date: field("Date"),
        contact: field("Contact")
    });

    saveItems();
    alert((kind === "lost" ? "Lost" : "Found") + " item reported successfully!");
    document.getElementById("content").innerHTML = "";
    refresh();
    document.getElementById("items").scrollIntoView({ behavior: "smooth" });
}

function submitLostItem(event) {
    submitItem("lost", event);
}

function submitFoundItem(event) {
    submitItem("found", event);
}

// ---------- Item details ----------
function openDetails(id) {
    const i = items.find(x => x.id == id);
    if (!i) return;

    showIn(`
        <div class="form-container details">
            <button class="btn ghost" onclick="closeDetails()">← Back</button>
            <span class="badge ${i.type}">${i.type === "lost" ? "LOST" : "FOUND"}</span>
            <h2>${escapeHtml(i.name)}</h2>
            <dl>
                <dt>Category</dt><dd>${escapeHtml(i.category)}</dd>
                <dt>Description</dt><dd>${escapeHtml(i.description)}</dd>
                <dt>Location</dt><dd>${escapeHtml(i.location)}</dd>
                <dt>Date</dt><dd>${escapeHtml(i.date)}</dd>
                <dt>Contact</dt><dd>${escapeHtml(i.contact)}</dd>
            </dl>
        </div>`);
}

function closeDetails() {
    document.getElementById("content").innerHTML = "";
}

// ---------- Info panel (shown when an orbiting item is clicked) ----------
function showInfo(id) {
    const i = items.find(x => x.id == id);
    if (!i) return;

    const box = document.getElementById("info");
    box.style.borderTop = `4px solid ${i.type === "lost" ? "var(--lost)" : "var(--found)"}`;
    box.innerHTML = `
        <span class="badge ${i.type}">${i.type === "lost" ? "LOST" : "FOUND"}</span>
        <h3>${escapeHtml(i.name)}</h3>
        <p class="meta">${escapeHtml(i.category)} · ${escapeHtml(i.location)} · ${escapeHtml(i.date)}</p>
        <p>${escapeHtml(i.description)}</p>
        <p class="meta">Contact: ${escapeHtml(i.contact)}</p>
        <button class="btn" onclick="openDetails(${i.id})">Open full details</button>`;
}

// ---------- Revolving orbit ----------
let orbitFrame = null;

function renderOrbit() {
    const orbit = document.getElementById("orbit");
    orbit.querySelectorAll(".float").forEach(el => el.remove());

    orbit.insertAdjacentHTML("beforeend", items.map(i => `
        <div class="float ${i.type}" data-id="${i.id}">
            <small>${i.type === "lost" ? "Lost" : "Found"} · ${escapeHtml(i.category)}</small>
            <b>${escapeHtml(i.name)}</b>
        </div>`).join(""));

    const place = t => {
        const tiles = orbit.querySelectorAll(".float");
        const w = orbit.clientWidth, h = orbit.clientHeight, n = tiles.length;

        tiles.forEach((el, k) => {
            const a = t * 0.4 + k * (2 * Math.PI / n);
            const x = w / 2 + Math.cos(a) * w * 0.38;
            const y = h / 2 + Math.sin(a) * h * 0.34;
            const depth = (Math.sin(a) + 1) / 2; // 0 = back, 1 = front

            el.style.transform = `translate(${x - 75}px, ${y - 44}px) scale(${0.7 + 0.35 * depth})`;
            el.style.opacity = 0.45 + 0.55 * depth;
            el.style.zIndex = Math.round(depth * 10);
        });
    };

    cancelAnimationFrame(orbitFrame);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        place(0);
    } else {
        const start = performance.now();
        const loop = now => {
            place((now - start) / 1000);
            orbitFrame = requestAnimationFrame(loop);
        };
        orbitFrame = requestAnimationFrame(loop);
    }
}

// ---------- Browse and search ----------
function filteredItems() {
    const q = document.getElementById("searchInput").value.toLowerCase().trim();
    const type = document.getElementById("filterType").value;
    const category = document.getElementById("filterCategory").value;
    const location = document.getElementById("filterLocation").value;

    return items.filter(i =>
        (type === "all" || i.type === type) &&
        (category === "all" || i.category === category) &&
        (location === "all" || i.location === location) &&
        (i.name.toLowerCase().includes(q) ||
         i.location.toLowerCase().includes(q) ||
         i.description.toLowerCase().includes(q))
    );
}

function showItems() {
    const container = document.getElementById("itemsContainer");
    if (!container) return;

    const list = filteredItems();
    container.innerHTML = "";

    if (list.length === 0) {
        container.innerHTML = "<p>No matching items found.</p>";
        return;
    }

    list.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card " + item.type;
        card.onclick = () => openDetails(item.id);

        const heading = document.createElement("h3");
        heading.textContent = item.name;

        const type = document.createElement("p");
        type.textContent = (item.type === "lost" ? "Lost" : "Found") + " · " + item.category;

        const description = document.createElement("p");
        description.textContent = item.description;

        const location = document.createElement("p");
        location.textContent = "Location: " + item.location;

        const date = document.createElement("p");
        date.textContent = "Date: " + item.date;

        const contact = document.createElement("p");
        contact.textContent = "Contact: " + item.contact;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = e => {
            e.stopPropagation();
            deleteItem(item.id);
        };

        card.append(heading, type, description, location, date, contact, deleteButton);
        container.appendChild(card);
    });
}

function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this item?")) return;

    items = items.filter(item => item.id !== id);
    saveItems();
    closeDetails();
    refresh();
}

// ---------- Events ----------
// Clicking an orbiting item shows its info panel
document.addEventListener("click", e => {
    const tile = e.target.closest(".float");
    if (tile) showInfo(tile.dataset.id);
});

// Search and filters update the list as you type or change them
["input", "change"].forEach(type =>
    document.addEventListener(type, e => {
        if (e.target.id === "searchInput" || e.target.id.startsWith("filter")) {
            showItems();
        }
    })
);

// ---------- Start ----------
document.getElementById("filterCategory").insertAdjacentHTML("beforeend", optionsHTML(CATEGORIES));
document.getElementById("filterLocation").insertAdjacentHTML("beforeend", optionsHTML(LOCATIONS));
refresh();