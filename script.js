
// =====================================
// EXPIRYALERT - SMART EXPIRY TRACKER
// =====================================

const STORAGE_KEY = "expiryAlertProducts";

// Get saved products from browser storage
let products = [];

try {
    products = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    if (!Array.isArray(products)) products = [];
} catch (error) {
    products = [];
}

// HTML elements
const productForm = document.getElementById("productForm");
const productName = document.getElementById("productName");
const category = document.getElementById("category");
const quantity = document.getElementById("quantity");
const expiryDate = document.getElementById("expiryDate");
const locationInput = document.getElementById("location");

const productTable = document.getElementById("productTable");
const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");

const editId = document.getElementById("editId");
const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");

// Get today's date without timezone errors
function getToday() {
    const now = new Date();

    return new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );
}

// Calculate days remaining
function getDaysRemaining(dateString) {
    const parts = dateString.split("-").map(Number);

    const expiry = new Date(
        parts[0],
        parts[1] - 1,
        parts[2]
    );

    const difference = expiry.getTime() - getToday().getTime();

    return Math.round(difference / (1000 * 60 * 60 * 24));
}

// Determine product status
function getStatus(dateString) {
    const days = getDaysRemaining(dateString);

    if (days < 0) {
        return "expired";
    }

    if (days <= 7) {
        return "soon";
    }

    return "safe";
}

// Save products in browser
function saveProducts() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(products)
    );
}

// Escape user-entered text before displaying it
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}

// Format expiry date
function formatDate(dateString) {
    const parts = dateString.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Display status label
function getStatusLabel(status) {
    if (status === "expired") return "Expired";
    if (status === "soon") return "Expiring Soon";
    return "Safe";
}

// Update dashboard numbers
function updateDashboard() {
    let expired = 0;
    let soon = 0;
    let safe = 0;

    products.forEach(function (product) {
        const status = getStatus(product.expiryDate);

        if (status === "expired") expired++;
        else if (status === "soon") soon++;
        else safe++;
    });

    document.getElementById("totalCount").textContent =
        products.length;

    document.getElementById("expiredCount").textContent =
        expired;

    document.getElementById("soonCount").textContent =
        soon;

    document.getElementById("safeCount").textContent =
        safe;
}

// Display inventory table
function displayProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedStatus = filterStatus.value;

    const filteredProducts = products.filter(function (product) {
        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText) ||
            product.location.toLowerCase().includes(searchText);

        const status = getStatus(product.expiryDate);

        const matchesStatus =
            selectedStatus === "all" ||
            selectedStatus === status;

        return matchesSearch && matchesStatus;
    });

    productTable.innerHTML = "";

    document.getElementById("emptyMessage").style.display =
        filteredProducts.length === 0 ? "block" : "none";

    filteredProducts.sort(function (a, b) {
        return a.expiryDate.localeCompare(b.expiryDate);
    });

    filteredProducts.forEach(function (product) {
        const status = getStatus(product.expiryDate);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td><strong>${escapeHTML(product.name)}</strong></td>
            <td>${escapeHTML(product.category)}</td>
            <td>${product.quantity}</td>
            <td>${formatDate(product.expiryDate)}</td>
            <td>${escapeHTML(product.location || "-")}</td>
            <td>
                <span class="status ${status}">
                    ${getStatusLabel(status)}
                </span>
            </td>
            <td>
                <button class="action-btn edit-btn"
                    data-action="edit"
                    data-id="${product.id}">
                    Edit
                </button>

                <button class="action-btn delete-btn"
                    data-action="delete"
                    data-id="${product.id}">
                    Delete
                </button>
            </td>
        `;

        productTable.appendChild(row);
    });
}

// Display expiry alerts
function displayAlerts() {
    const alertList = document.getElementById("alertList");

    const alerts = products
        .filter(function (product) {
            return getStatus(product.expiryDate) !== "safe";
        })
        .sort(function (a, b) {
            return a.expiryDate.localeCompare(b.expiryDate);
        });

    if (alerts.length === 0) {
        alertList.innerHTML = `
            <div class="no-alerts">
                ✓ No expiry alerts. All products are safe!
            </div>
        `;
        return;
    }

    alertList.innerHTML = "";

    alerts.forEach(function (product) {
        const status = getStatus(product.expiryDate);
        const days = getDaysRemaining(product.expiryDate);

        let message = "";

        if (status === "expired") {
            message = `Expired ${Math.abs(days)} day(s) ago`;
        } else if (days === 0) {
            message = "Expires today";
        } else {
            message = `Expires in ${days} day(s)`;
        }

        const alert = document.createElement("div");

        alert.className = "alert-item";

        if (status === "expired") {
            alert.classList.add("expired-alert");
        }

        alert.innerHTML = `
            <strong>${escapeHTML(product.name)}</strong>
            ${message} | Quantity: ${product.quantity}
            | Expiry: ${formatDate(product.expiryDate)}
        `;

        alertList.appendChild(alert);
    });
}

// Refresh the entire application
function renderApp() {
    updateDashboard();
    displayProducts();
    displayAlerts();
}

// Add or update a product
productForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = productName.value.trim();
    const productCategory = category.value;
    const productQuantity = Number(quantity.value);
    const date = expiryDate.value;
    const location = locationInput.value.trim();

    if (!name || !productCategory || !date) {
        alert("Please fill in all required fields.");
        return;
    }

    if (!Number.isSafeInteger(productQuantity) || productQuantity < 1) {
        alert("Please enter a valid whole number for quantity.");
        return;
    }

    const parts = date.split("-").map(Number);
    const validDate = new Date(
        parts[0],
        parts[1] - 1,
        parts[2]
    );

    if (
        parts.length !== 3 ||
        validDate.getFullYear() !== parts[0] ||
        validDate.getMonth() !== parts[1] - 1 ||
        validDate.getDate() !== parts[2]
    ) {
        alert("Please enter a valid expiry date.");
        return;
    }

    if (editId.value) {
        // Update existing product
        const existingProduct = products.find(function (item) {
            return item.id === editId.value;
        });

        if (!existingProduct) {
            alert("Product not found. Please try again.");
            resetForm();
            return;
        }

        existingProduct.name = name;
        existingProduct.category = productCategory;
        existingProduct.quantity = productQuantity;
        existingProduct.expiryDate = date;
        existingProduct.location = location;

        alert("Product updated successfully!");
    } else {
        // Create new product
        const newProduct = {
            id: crypto.randomUUID(),
            name: name,
            category: productCategory,
            quantity: productQuantity,
            expiryDate: date,
            location: location
        };

        products.push(newProduct);

        alert("Product added successfully!");
    }

    saveProducts();
    resetForm();
    renderApp();
});

// Edit and delete buttons
productTable.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    const product = products.find(function (item) {
        return item.id === id;
    });

    if (!product) return;

    if (action === "edit") {
        editId.value = product.id;
        productName.value = product.name;
        category.value = product.category;
        quantity.value = product.quantity;
        expiryDate.value = product.expiryDate;
        locationInput.value = product.location;

        document.getElementById("formTitle").textContent =
            "Edit Product";

        submitBtn.textContent = "Update Product";
        cancelEdit.hidden = false;

        document.getElementById("add-product").scrollIntoView({
            behavior: "smooth"
        });
    }

    if (action === "delete") {
        const confirmDelete = confirm(
            `Are you sure you want to delete ${product.name}?`
        );

        if (confirmDelete) {
            products = products.filter(function (item) {
                return item.id !== id;
            });

            saveProducts();
            renderApp();

            if (editId.value === id) {
                resetForm();
            }

            alert("Product deleted successfully!");
        }
    }
});

// Reset form
function resetForm() {
    productForm.reset();
    editId.value = "";

    document.getElementById("formTitle").textContent =
        "Add New Product";

    submitBtn.textContent = "+ Add Product";
    cancelEdit.hidden = true;
}

// Cancel editing
cancelEdit.addEventListener("click", resetForm);

// Search products
searchInput.addEventListener("input", displayProducts);

// Filter products
filterStatus.addEventListener("change", displayProducts);

// Display current date
document.getElementById("today").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

// Start application
renderApp();
