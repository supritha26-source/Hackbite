
// ---------- Data ----------
const CATEGORIES = ["Electronics", "Books", "ID/Cards", "Clothing", "Keys", "Other"];
const LOCATIONS = ["Library", "Canteen", "Main Block", "Sports Ground", "Other"];

const API_URL = "http://localhost:3000/api/items";

let items = [];
let itemsLoaded = false;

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

// ---------- Backend ----------
function showSearchMessage() {
    document.getElementById("itemsContainer").innerHTML =
        "<p>Search for an item name or location to see matching results.</p>";
}

async function loadItems() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load items");
        }

        items = await response.json();
        itemsLoaded = true;
        return true;

    } catch (error) {
        console.error(error);
        document.getElementById("itemsContainer").innerHTML =
            "<p>Unable to connect to the backend. Please start the server.</p>";
        return false;
    }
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

// ---------- Submit item to backend ----------
async function submitItem(item) {
    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(item)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to submit report");
        }

        alert("Item reported successfully!");

        itemsLoaded = false;
        await loadItems();

        document.getElementById("content").innerHTML = "";
        refresh();
        showSearchMessage();

        document.getElementById("items").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        alert("Error: " + error.message);
    }
}

// ---------- Submit Lost Item ----------
function submitLostItem(event) {
    event.preventDefault();

    const item = {
        type: "lost",
        name: document.getElementById("lostName").value.trim(),
        category: document.getElementById("lostCategory").value,
        description: document.getElementById("lostDescription").value.trim(),
        location: document.getElementById("lostLocation").value,
        date: document.getElementById("lostDate").value,
        contact: document.getElementById("lostContact").value.trim()
    };

    submitItem(item);
}

// ---------- Submit Found Item ----------
function submitFoundItem(event) {
    event.preventDefault();

    const item = {
        type: "found",
        name: document.getElementById("foundName").value.trim(),
        category: document.getElementById("foundCategory").value,
        description: document.getElementById("foundDescription").value.trim(),
        location: document.getElementById("foundLocation").value,
        date: document.getElementById("foundDate").value,
        contact: document.getElementById("foundContact").value.trim()
    };

    submitItem(item);
}

// ---------- Search ----------
async function searchItems() {
    const search = document.getElementById("searchInput").value.trim();

    if (!search &&
        document.getElementById("filterType").value === "all" &&
        document.getElementById("filterCategory").value === "all" &&
        document.getElementById("filterLocation").value === "all") {
        showSearchMessage();
        return;
    }

    if (!itemsLoaded) {
        const success = await loadItems();
        if (!success) return;

        renderOrbit();
    }

    showItems();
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
                <dt>Category</dt><dd>${escapeHtml(i.category || "Other")}</dd>
                <dt>Description</dt><dd>${escapeHtml(i.description || "")}</dd>
                <dt>Location</dt><dd>${escapeHtml(i.location)}</dd>
                <dt>Date</dt><dd>${escapeHtml(i.date)}</dd>
                <dt>Contact</dt><dd>${escapeHtml(i.contact || "")}</dd>
            </dl>
        </div>`);
}

function closeDetails() {
    document.getElementById("content").innerHTML = "";
}

// ---------- Info panel ----------
function showInfo(id) {
    const i = items.find(x => x.id == id);
    if (!i) return;

    const box = document.getElementById("info");
    if (!box) return;

    box.style.borderTop = `4px solid ${i.type === "lost" ? "var(--lost)" : "var(--found)"}`;

    box.innerHTML = `
        <span class="badge ${i.type}">${i.type === "lost" ? "LOST" : "FOUND"}</span>
        <h3>${escapeHtml(i.name)}</h3>
        <p class="meta">${escapeHtml(i.category || "Other")} · ${escapeHtml(i.location)} · ${escapeHtml(i.date)}</p>
        <p>${escapeHtml(i.description || "")}</p>
        <p class="meta">Contact: ${escapeHtml(i.contact || "")}</p>
        <button class="btn" onclick="openDetails('${i.id}')">Open full details</button>`;
}

// ---------- Revolving orbit ----------
let orbitFrame = null;

function renderOrbit() {
    const orbit = document.getElementById("orbit");
    if (!orbit) return;

    orbit.querySelectorAll(".float").forEach(el => el.remove());

    orbit.insertAdjacentHTML("beforeend", items.map(i => `
        <div class="float ${i.type}" data-id="${i.id}">
            <small>${i.type === "lost" ? "Lost" : "Found"} · ${escapeHtml(i.category || "Other")}</small>
            <b>${escapeHtml(i.name)}</b>
        </div>`).join(""));

    const place = t => {
        const tiles = orbit.querySelectorAll(".float");
        const w = orbit.clientWidth;
        const h = orbit.clientHeight;
        const n = tiles.length;

        if (!n) return;

        tiles.forEach((el, k) => {
            const a = t * 0.4 + k * (2 * Math.PI / n);
            const x = w / 2 + Math.cos(a) * w * 0.38;
            const y = h / 2 + Math.sin(a) * h * 0.34;
            const depth = (Math.sin(a) + 1) / 2;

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
        (category === "all" || (i.category || "Other") === category) &&
        (location === "all" || i.location === location) &&
        (
            i.name.toLowerCase().includes(q) ||
            (i.location || "").toLowerCase().includes(q) ||
            (i.description || "").toLowerCase().includes(q) ||
            (i.category || "").toLowerCase().includes(q)
        )
    );
}

function showItems() {
    const container = document.getElementById("itemsContainer");
    if (!container) return;

    const q = document.getElementById("searchInput").value.trim();
    const type = document.getElementById("filterType").value;
    const category = document.getElementById("filterCategory").value;
    const locationFilter = document.getElementById("filterLocation").value;

    if (!q && type === "all" && category === "all" && locationFilter === "all") {
        showSearchMessage();
        return;
    }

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

        const typeText = document.createElement("p");
        typeText.textContent =
            (item.type === "lost" ? "Lost" : "Found") +
            " · " + (item.category || "Other");

        const categoryText = document.createElement("p");
        categoryText.textContent = "Category: " + (item.category || "Other");

        const locationText = document.createElement("p");
        locationText.textContent = "Location: " + item.location;

        const dateText = document.createElement("p");
        dateText.textContent = "Date: " + item.date;

        card.append(heading, typeText, categoryText);

        if (item.description) {
            const description = document.createElement("p");
            description.textContent = "Description: " + item.description;
            card.appendChild(description);
        }

        card.append(locationText, dateText);

        if (item.contact) {
            const contact = document.createElement("p");
            contact.textContent = "Contact: " + item.contact;
            card.appendChild(contact);
        }

        if (item.source === "new report") {
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";

            deleteButton.onclick = e => {
                e.stopPropagation();
                deleteItem(item.id);
            };

            card.appendChild(deleteButton);
        }

        container.appendChild(card);
    });
}

// ---------- Delete new report ----------
async function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this item?")) return;

    try {
        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to delete item");
        }

        alert("Item deleted successfully!");

        itemsLoaded = false;
        await loadItems();
        refresh();

    } catch (error) {
        alert(error.message);
    }
}

// ---------- Events ----------
document.addEventListener("click", e => {
    const tile = e.target.closest(".float");
    if (tile) showInfo(tile.dataset.id);
});

document.addEventListener("input", e => {
    if (e.target.id === "searchInput") {
        searchItems();
    }
});

document.addEventListener("change", e => {
    if (e.target.id.startsWith("filter")) {
        showItems();
    }
});

// ---------- Start ----------
document.getElementById("filterCategory").insertAdjacentHTML(
    "beforeend",
    optionsHTML(CATEGORIES)
);

document.getElementById("filterLocation").insertAdjacentHTML(
    "beforeend",
    optionsHTML(LOCATIONS)
);

loadItems().then(success => {
    if (success) {
        renderOrbit();
        showSearchMessage();
    }
});
