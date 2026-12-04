
// Get saved items from LocalStorage
let items = JSON.parse(localStorage.getItem("campusItems")) || [];

// Save items
function saveItems() {
    localStorage.setItem("campusItems", JSON.stringify(items));
}

// HOME PAGE
function showHome() {
    document.getElementById("content").innerHTML = `
        <div class="form-container">
            <h2>Welcome to CampusFind!</h2>
            <p>Helping students reunite with their belongings.</p>
            <p>Report lost items or help someone find theirs.</p>
        </div>
    `;
}

// LOST ITEM FORM
function showLostForm() {
    document.getElementById("content").innerHTML = `
        <div class="form-container">
            <h2>Report a Lost Item</h2>

            <form id="lostForm" onsubmit="submitLostItem(event)">
                <input type="text" id="lostName"
                    placeholder="Item Name" required>

                <textarea id="lostDescription"
                    placeholder="Description" required></textarea>

                <input type="text" id="lostLocation"
                    placeholder="Where did you lose it?" required>

                <input type="date" id="lostDate" required>

                <input type="text" id="lostContact"
                    placeholder="Your Contact Details" required>

                <button type="submit">Submit Lost Report</button>
            </form>
        </div>
    `;
}

// FOUND ITEM FORM
function showFoundForm() {
    document.getElementById("content").innerHTML = `
        <div class="form-container">
            <h2>Report a Found Item</h2>

            <form id="foundForm" onsubmit="submitFoundItem(event)">
                <input type="text" id="foundName"
                    placeholder="Item Name" required>

                <textarea id="foundDescription"
                    placeholder="Description" required></textarea>

                <input type="text" id="foundLocation"
                    placeholder="Where did you find it?" required>

                <input type="date" id="foundDate" required>

                <input type="text" id="foundContact"
                    placeholder="Your Contact Details" required>

                <button type="submit">Submit Found Report</button>
            </form>
        </div>
    `;
}

// SUBMIT LOST ITEM
function submitLostItem(event) {
    event.preventDefault();

    const item = {
        id: Date.now(),
        type: "Lost",
        name: document.getElementById("lostName").value.trim(),
        description: document.getElementById("lostDescription").value.trim(),
        location: document.getElementById("lostLocation").value.trim(),
        date: document.getElementById("lostDate").value,
        contact: document.getElementById("lostContact").value.trim()
    };

    items.push(item);
    saveItems();

    alert("Lost item reported successfully!");
    showItems();
}

// SUBMIT FOUND ITEM
function submitFoundItem(event) {
    event.preventDefault();

    const item = {
        id: Date.now(),
        type: "Found",
        name: document.getElementById("foundName").value.trim(),
        description: document.getElementById("foundDescription").value.trim(),
        location: document.getElementById("foundLocation").value.trim(),
        date: document.getElementById("foundDate").value,
        contact: document.getElementById("foundContact").value.trim()
    };

    items.push(item);
    saveItems();

    alert("Found item reported successfully!");
    showItems();
}

// DISPLAY ITEMS
function showItems() {
    const container = document.getElementById("itemsContainer");
    const content = document.getElementById("content");

    if (!container) return;

    const search = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(search) ||
        item.location.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search)
    );

    container.innerHTML = "";

    if (filteredItems.length === 0) {
        container.innerHTML = "<p>No matching items found.</p>";
        return;
    }

    filteredItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";

        const heading = document.createElement("h3");
        heading.textContent = item.name;

        const type = document.createElement("p");
        type.textContent = item.type + " Item";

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
        deleteButton.onclick = () => deleteItem(item.id);

        card.append(
            heading, type, description,
            location, date, contact, deleteButton
        );

        container.appendChild(card);
    });
}

// DELETE ITEM
function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this item?")) {
        return;
    }

    items = items.filter(item => item.id !== id);
    saveItems();
    showItems();
}

// SEARCH WHILE TYPING
document.addEventListener("input", function(event) {
    if (event.target.id === "searchInput") {
        showItems();
    }
});

// SHOW HOME WHEN WEBSITE OPENS
showHome();
