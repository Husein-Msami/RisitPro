window.initMobileMenu();

const invoiceForm = document.getElementById("invoice-form");
const invoiceItems = document.getElementById("invoice-items");
const invoiceFeedback = document.getElementById("invoice-feedback");
const invoiceNumber = document.getElementById("invoice-number");
const invoiceNumberBadge = document.getElementById("invoice-number-badge");
const invoiceDate = document.getElementById("invoice-date");
const dueDate = document.getElementById("invoice-due-date");
const taxInput = document.getElementById("invoice-tax");
const discountInput = document.getElementById("invoice-discount");
const invoiceStorageKey = "risitpro-invoices";

function toDateInputValue(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function formatCurrency(amount) {
  return `TZS ${new Intl.NumberFormat("en-TZ", {
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function setFeedback(message, isError = false) {
  invoiceFeedback.textContent = message;
  invoiceFeedback.classList.toggle("is-error", isError);
}

function updateInvoiceTotals() {
  let subtotal = 0;

  invoiceItems.querySelectorAll(".invoice-item-row").forEach((row) => {
    const quantity = Number(row.querySelector(".item-quantity").value) || 0;
    const price = Number(row.querySelector(".item-price").value) || 0;
    const amount = quantity * price;
    subtotal += amount;
    row.querySelector(".item-total").textContent = formatCurrency(amount);
  });

  const discountPercent = Number(discountInput.value) || 0;
  const taxPercent = Number(taxInput.value) || 0;
  const discountAmount = subtotal * discountPercent / 100;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * taxPercent / 100;

  document.getElementById("invoice-subtotal").textContent = formatCurrency(subtotal);
  document.getElementById("invoice-discount-amount").textContent =
    `- ${formatCurrency(discountAmount)}`;
  document.getElementById("invoice-tax-amount").textContent = formatCurrency(taxAmount);
  document.getElementById("invoice-total").textContent =
    formatCurrency(taxableAmount + taxAmount);
}

function createInvoiceItemRow() {
  const row = document.createElement("tr");
  row.className = "invoice-item-row";
  row.innerHTML = `
    <td>
      <input class="item-description" name="itemDescription" type="text"
        aria-label="Item description" placeholder="Product or service" required>
    </td>
    <td>
      <input class="item-quantity" name="itemQuantity" type="number" min="0.01"
        step="0.01" value="1" aria-label="Item quantity" required>
    </td>
    <td>
      <input class="item-price" name="itemPrice" type="number" min="0"
        step="0.01" placeholder="0.00" aria-label="Unit price in TZS" required>
    </td>
    <td class="item-total">TZS 0</td>
    <td>
      <button class="invoice-remove-item-button" type="button" aria-label="Remove item">
        <wa-icon name="trash"></wa-icon>
      </button>
    </td>
  `;
  return row;
}

const today = new Date();
const defaultDueDate = new Date(today);
defaultDueDate.setDate(defaultDueDate.getDate() + 30);
invoiceDate.value = toDateInputValue(today);
dueDate.value = toDateInputValue(defaultDueDate);
dueDate.min = invoiceDate.value;
invoiceNumber.value =
  `INV-${today.getFullYear()}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
invoiceNumberBadge.textContent = invoiceNumber.value;

document.getElementById("add-invoice-item").addEventListener("click", () => {
  invoiceItems.appendChild(createInvoiceItemRow());
  updateInvoiceTotals();
});

invoiceItems.addEventListener("input", updateInvoiceTotals);
invoiceItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest(".invoice-remove-item-button");
  if (!removeButton) return;

  const row = removeButton.closest(".invoice-item-row");
  if (invoiceItems.querySelectorAll(".invoice-item-row").length === 1) {
    row.querySelector(".item-description").value = "";
    row.querySelector(".item-quantity").value = "1";
    row.querySelector(".item-price").value = "";
  } else {
    row.remove();
  }
  updateInvoiceTotals();
});

taxInput.addEventListener("input", updateInvoiceTotals);
discountInput.addEventListener("input", updateInvoiceTotals);

invoiceDate.addEventListener("change", () => {
  dueDate.min = invoiceDate.value;
  if (dueDate.value && dueDate.value < invoiceDate.value) {
    dueDate.value = invoiceDate.value;
  }
});

document.getElementById("print-invoice").addEventListener("click", () => {
  window.print();
});

invoiceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setFeedback("");

  if (dueDate.value < invoiceDate.value) {
    dueDate.setCustomValidity("Due date must be on or after the invoice date.");
    dueDate.reportValidity();
    dueDate.setCustomValidity("");
    return;
  }

  const rows = Array.from(invoiceItems.querySelectorAll(".invoice-item-row"));
  const items = rows.map((row) => {
    const quantity = Number(row.querySelector(".item-quantity").value);
    const unitPrice = Number(row.querySelector(".item-price").value);
    return {
      description: row.querySelector(".item-description").value.trim(),
      quantity,
      unitPrice,
      amount: quantity * unitPrice,
    };
  });
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const discountPercent = Number(discountInput.value) || 0;
  const taxPercent = Number(taxInput.value) || 0;
  const discountAmount = subtotal * discountPercent / 100;
  const taxAmount = (subtotal - discountAmount) * taxPercent / 100;
  const invoice = {
    invoiceNumber: invoiceNumber.value,
    invoiceDate: invoiceDate.value,
    dueDate: dueDate.value,
    customer: {
      name: invoiceForm.elements.namedItem("customerName").value.trim(),
      email: invoiceForm.elements.namedItem("customerEmail").value.trim(),
      phone: invoiceForm.elements.namedItem("customerPhone").value.trim(),
      address: invoiceForm.elements.namedItem("customerAddress").value.trim(),
    },
    items,
    subtotal,
    discountPercent,
    discountAmount,
    taxPercent,
    taxAmount,
    total: subtotal - discountAmount + taxAmount,
    notes: invoiceForm.elements.namedItem("notes").value.trim(),
    status: "Pending",
    savedAt: new Date().toISOString(),
  };

  try {
    const savedInvoices = JSON.parse(localStorage.getItem(invoiceStorageKey) || "[]");
    if (!Array.isArray(savedInvoices)) {
      throw new Error("Saved invoice data is not in the expected format.");
    }

    savedInvoices.push(invoice);
    localStorage.setItem(invoiceStorageKey, JSON.stringify(savedInvoices));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Browser storage is unavailable.";
    setFeedback(`Invoice could not be saved: ${message}`, true);
    return;
  }

  setFeedback(`Invoice ${invoice.invoiceNumber} saved in this browser.`);
});

updateInvoiceTotals();
