
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import csv from "csv-parser";

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_FILE = path.join(__dirname, "../dataset/lost_found_dataset.csv");
const DATA_FILE = path.join(__dirname, "items.json");

app.use(cors());
app.use(express.json());

// Read newly submitted reports
function readNewItems() {
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, "[]");
    }

    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

// Save newly submitted reports
function saveNewItems(items) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}

// Read existing CSV dataset
function readDataset() {
    return new Promise((resolve, reject) => {
        const results = [];

        fs.createReadStream(CSV_FILE)
            .pipe(csv())
            .on("data", row => {
                results.push({
                    id: row.item_id,
                    name: row.item_name,
                    category: row.category,
                    type: row.status.toLowerCase(),
                    location: row.location,
                    date: row.date,
                    description: "",
                    contact: "",
                    source: "dataset"
                });
            })
            .on("end", () => resolve(results))
            .on("error", reject);
    });
}

// Backend health check
app.get("/api/health", (req, res) => {
    res.json({ message: "CampusFind backend is running!" });
});

// Get dataset records and new reports
app.get("/api/items", async (req, res) => {
    try {
        const datasetItems = await readDataset();
        const newItems = readNewItems();

        let items = [...datasetItems, ...newItems];

        const type = req.query.type?.toLowerCase();
        const search = req.query.search?.toLowerCase();

        if (type) {
            items = items.filter(item => item.type === type);
        }

        if (search) {
            items = items.filter(item =>
                [item.name, item.category, item.location, item.description]
                    .some(value =>
                        String(value || "").toLowerCase().includes(search)
                    )
            );
        }

        res.json(items);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to read dataset." });
    }
});

// Submit a new report
app.post("/api/items", (req, res) => {
    const { type, name, description, location, date, contact, category } = req.body;

    if (
        !["lost", "found"].includes(String(type).toLowerCase()) ||
        !name?.trim() ||
        !description?.trim() ||
        !location?.trim() ||
        !date ||
        !contact?.trim()
    ) {
        return res.status(400).json({
            error: "Please fill in all required fields correctly."
        });
    }

    const items = readNewItems();

    const newItem = {
        id: "NEW" + Date.now(),
        type: type.toLowerCase(),
        name: name.trim(),
        description: description.trim(),
        location: location.trim(),
        date,
        contact: contact.trim(),
        category: category?.trim() || "Other",
        source: "new report"
    };

    items.push(newItem);
    saveNewItems(items);

    res.status(201).json(newItem);
});

// Delete a newly submitted report
app.delete("/api/items/:id", (req, res) => {
    const items = readNewItems();

    const updatedItems = items.filter(
        item => String(item.id) !== req.params.id
    );

    if (updatedItems.length === items.length) {
        return res.status(404).json({
            error: "New report not found. Sample dataset records cannot be deleted."
        });
    }

    saveNewItems(updatedItems);

    res.json({ message: "Report deleted successfully." });
});

app.listen(PORT, () => {
    console.log(`CampusFind backend running at http://localhost:${PORT}`);
});
