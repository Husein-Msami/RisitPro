window.initMobileMenu();

const invoiceTable = document.querySelector(".invoice-table");
const invoiceSearch = document.getElementById("invoice-search"); // Hupata kisanduku cha kuandika utafutaji wa invoice.
const invoiceSearchButton = document.getElementById("invoice-search-button"); // Hupata kitufe cha Search ya invoice.

if (invoiceTable) {
  const viewDialog = document.getElementById("invoice-view-dialog");
  const viewDetails = document.getElementById("invoice-view-details");
  const invoiceTableBody = invoiceTable.querySelector("tbody"); // Hupata sehemu ya jedwali yenye mistari ya invoice.

  function getInvoiceData(row) {
    const cells = row.querySelectorAll("td");
    return {
      invoice: cells[0]?.textContent.trim() || "",
      client: cells[1]?.textContent.trim() || "",
      date: cells[2]?.textContent.trim() || "",
      amount: cells[3]?.textContent.trim() || "",
      status: cells[4]?.textContent.trim() || "",
    };
  }

  invoiceTable.querySelectorAll("tbody tr").forEach((row) => {
    const extraCells = Array.from(row.querySelectorAll("td")).slice(5);
    extraCells.forEach((cell) => cell.remove());

    const actionCell = document.createElement("td");
    actionCell.className = "invoice-actions";
    actionCell.innerHTML = `
      <wa-dropdown placement="bottom-end">
        <wa-button slot="trigger" appearance="plain" size="small" aria-label="Open actions menu">
          <wa-icon name="ellipsis-vertical"></wa-icon>
        </wa-button>
        <wa-menu class="dotsMenu">
          <wa-menu-item value="view">
            <wa-icon slot="start" name="eye"></wa-icon>
          </wa-menu-item>
          <wa-menu-item value="download">
            <wa-icon slot="start" name="download"></wa-icon>
          </wa-menu-item>
          <wa-divider></wa-divider>
          <wa-menu-item value="remove" class="invoice-remove-item">
            <wa-icon slot="start" name="trash"></wa-icon>
          </wa-menu-item>
        </wa-menu>
      </wa-dropdown>
    `;
    row.appendChild(actionCell);
  });

  if (invoiceSearch && invoiceSearchButton && invoiceTableBody) { // Huwasha utafutaji tu kama sehemu na kitufe vipo.
    const invoiceRows = Array.from(invoiceTableBody.rows); // Huhifadhi mistari halisi ya invoice kabla ya kuongeza ujumbe.
    const emptyRow = document.createElement("tr"); // Hutengeneza mstari wa ujumbe pale hakuna invoice inayolingana.
    const emptyCell = document.createElement("td"); // Hutengeneza seli ya kuweka ujumbe.
    emptyCell.colSpan = 6; // Hufanya seli ichukue nafasi ya safu zote sita za jedwali.
    emptyCell.textContent = "No invoices match your search."; // Huandika ujumbe wa matokeo yasipopatikana.
    emptyRow.hidden = true; // Huficha ujumbe mpaka utafutaji ukose matokeo.
    emptyRow.appendChild(emptyCell); // Huweka seli ndani ya mstari wa ujumbe.
    invoiceTableBody.appendChild(emptyRow); // Huongeza mstari wa ujumbe chini ya jedwali.

    function filterInvoices() { // Huchuja invoice kulingana na maandishi yaliyoingizwa.
      const query = String(invoiceSearch.value || "").trim().toLocaleLowerCase(); // Husafisha utafutaji na kuufanya usitegemee herufi kubwa/ndogo.
      let visibleInvoices = 0; // Huanza kuhesabu invoice zinazolingana.

      invoiceRows.forEach((row) => { // Hupitia kila invoice moja baada ya nyingine.
        const invoiceText = Array.from(row.cells).slice(0, 5).map((cell) => cell.textContent).join(" "); // Huchukua taarifa za invoice pekee bila menyu ya vitendo.
        const matches = invoiceText.toLocaleLowerCase().includes(query); // Hukagua kama namba, mteja, tarehe, kiasi au hali inalingana.
        row.hidden = !matches; // Huonyesha invoice inayolingana na kuficha isiyolingana.
        if (matches) visibleInvoices += 1; // Huongeza hesabu kwa kila invoice inayoonekana.
      });

      emptyRow.hidden = visibleInvoices > 0; // Huonyesha ujumbe tu ikiwa hakuna invoice inayolingana.
    }

    invoiceSearch.addEventListener("input", filterInvoices); // Huchuja papo hapo kila maandishi yanapobadilika.
    invoiceSearchButton.addEventListener("click", filterInvoices); // Huchuja mtumiaji anapobofya kitufe cha Search.
    invoiceSearch.addEventListener("keydown", (event) => { // Husikiliza vitufe vinavyobonyezwa kwenye kisanduku cha utafutaji.
      if (event.key === "Enter") { // Hukagua kama mtumiaji amebonyeza Enter.
        event.preventDefault(); // Huzuia Enter kuwasilisha form au ku-refresh ukurasa.
        filterInvoices(); // Huendesha utafutaji kama kubofya Search.
      }
    });
  }

  invoiceTable.addEventListener("click", (event) => {
    const menuItem = event.target.closest("wa-menu-item");
    if (!menuItem) return;

    const row = menuItem.closest("tr");
    const invoice = getInvoiceData(row);
    const dropdown = menuItem.closest("wa-dropdown");

    if (menuItem.value === "view") {
      viewDetails.innerHTML = `
        <dt>Invoice</dt><dd>${invoice.invoice}</dd>
        <dt>Customer</dt><dd>${invoice.client}</dd>
        <dt>Date</dt><dd>${invoice.date}</dd>
        <dt>Amount</dt><dd>${invoice.amount}</dd>
        <dt>Status</dt><dd>${invoice.status}</dd>
      `;
      viewDialog.open = true;
    }

    if (menuItem.value === "download") {
      const csv = [
        ["Invoice", "Customer", "Date", "Amount", "Status"],
        [invoice.invoice, invoice.client, invoice.date, invoice.amount, invoice.status],
      ].map((values) =>
        values.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      ).join("\n");
      const link = document.createElement("a");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      link.href = url;
      link.download = `${invoice.invoice || "invoice"}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }

    if (menuItem.value === "remove") {
      if (window.confirm(`Remove invoice ${invoice.invoice}?`)) {
        row.remove();
      }
    }

    if (dropdown) dropdown.open = false;
  });

  document.getElementById("invoice-dialog-close").addEventListener("click", () => {
    viewDialog.open = false;
  });
}
