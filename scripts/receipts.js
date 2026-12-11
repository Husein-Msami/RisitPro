window.initMobileMenu();

const receiptTable = document.querySelector(".receipt-list-column .invoice-table");

if (receiptTable) {
  const receiptRows = Array.from(receiptTable.querySelectorAll("tbody tr"));
  const receiptFields = {
    number: document.getElementById("receipt-number"),
    date: document.getElementById("receipt-date"),
    amount: document.getElementById("receipt-amount"),
    customer: document.getElementById("receipt-customer"),
    paymentMethod: document.getElementById("receipt-payment-method"),
    invoice: document.getElementById("receipt-invoice"),
    status: document.getElementById("receipt-status"),
  };

  function showReceipt(row, index) {
    const [invoiceCell, customerCell, dateCell, amountCell] = row.cells;
    const invoice = invoiceCell.textContent.trim();

    receiptFields.number.textContent = `RCT-${String(index + 1).padStart(3, "0")}`;
    receiptFields.date.textContent = dateCell.textContent.trim();
    receiptFields.amount.textContent = amountCell.textContent.trim();
    receiptFields.customer.textContent = customerCell.textContent.trim();
    receiptFields.paymentMethod.textContent = row.dataset.paymentMethod || "Not specified";
    receiptFields.invoice.textContent = invoice;

    receiptRows.forEach((receiptRow) => {
      receiptRow.setAttribute("aria-pressed", String(receiptRow === row));
    });
  }

  receiptRows.forEach((row, index) => {
    const invoice = row.cells[0].textContent.trim();
    row.classList.add("receipt-row");
    row.tabIndex = 0;
    row.setAttribute("role", "button");
    row.setAttribute("aria-label", `View receipt for invoice ${invoice}`);
    row.addEventListener("click", () => showReceipt(row, index));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showReceipt(row, index);
      }
    });
  });

  if (receiptRows.length > 0) {
    showReceipt(receiptRows[0], 0);
  }

  const downloadButton = document.getElementById("receipt-download-pdf");
  const shareButton = document.getElementById("receipt-share");
  const actionStatus = document.getElementById("receipt-action-status");

  function getReceiptData() {
    return {
      number: receiptFields.number.textContent.trim(),
      date: receiptFields.date.textContent.trim(),
      amount: receiptFields.amount.textContent.trim(),
      customer: receiptFields.customer.textContent.trim(),
      paymentMethod: receiptFields.paymentMethod.textContent.trim(),
      invoice: receiptFields.invoice.textContent.trim(),
      status: receiptFields.status.textContent.trim(),
    };
  }

  function getReceiptFileName(receipt) {
    const safeNumber = receipt.number.replace(/[^a-z0-9_-]/gi, "-") || "receipt";
    return `${safeNumber}.pdf`;
  }

  function createReceiptPdf(receipt) {
    const JsPDF = window.jspdf && window.jspdf.jsPDF;
    if (typeof JsPDF !== "function") {
      throw new Error("The PDF generator is unavailable.");
    }

    const pdf = new JsPDF({ format: "a4", unit: "mm" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 24;

    pdf.setTextColor(35, 40, 55);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text("RisitPro", pageWidth / 2, 24, { align: "center" });
    pdf.setFontSize(12);
    pdf.text("PAYMENT RECEIPT", pageWidth / 2, 34, { align: "center" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(`${receipt.number} - ${receipt.date}`, pageWidth / 2, 42, { align: "center" });

    pdf.setTextColor(75, 63, 220);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(23);
    pdf.text(receipt.amount || "-", pageWidth / 2, 60, { align: "center" });

    pdf.setDrawColor(190, 190, 190);
    pdf.line(margin, 70, pageWidth - margin, 70);

    const details = [
      ["Customer Name", receipt.customer],
      ["Payment Method", receipt.paymentMethod],
      ["Invoice Number", receipt.invoice],
      ["Paid Status", receipt.status],
    ];
    let y = 84;

    details.forEach(([label, value]) => {
      const valueLines = pdf.splitTextToSize(value || "-", pageWidth - margin * 2 - 48);
      if (y + valueLines.length * 6 > pageHeight - 24) {
        pdf.addPage();
        y = 24;
      }

      pdf.setTextColor(100, 100, 100);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.text(label, margin, y);

      pdf.setTextColor(35, 40, 55);
      pdf.setFont("helvetica", "bold");
      pdf.text(valueLines, pageWidth - margin, y, { align: "right" });
      y += Math.max(1, valueLines.length) * 6 + 8;
    });

    pdf.setDrawColor(190, 190, 190);
    pdf.line(margin, y, pageWidth - margin, y);
    pdf.setTextColor(100, 100, 100);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text("Thank you for your payment", pageWidth / 2, y + 12, { align: "center" });

    return pdf;
  }

  function getReceiptShareText(receipt) {
    return [
      `Receipt ${receipt.number}`,
      `Date: ${receipt.date}`,
      `Customer: ${receipt.customer}`,
      `Amount: ${receipt.amount}`,
      `Payment method: ${receipt.paymentMethod}`,
      `Invoice: ${receipt.invoice}`,
      `Status: ${receipt.status}`,
    ].join("\n");
  }

  if (downloadButton && actionStatus) {
    downloadButton.addEventListener("click", () => {
      try {
        const receipt = getReceiptData();
        createReceiptPdf(receipt).save(getReceiptFileName(receipt));
        actionStatus.textContent = "Receipt PDF downloaded.";
      } catch (error) {
        actionStatus.textContent = "Could not create the receipt PDF. Please try again.";
        console.error("Receipt PDF download failed:", error);
      }
    });
  }

  if (shareButton && actionStatus) {
    shareButton.addEventListener("click", async () => {
      const receipt = getReceiptData();
      const text = getReceiptShareText(receipt);

      try {
        if (typeof navigator.share === "function") {
          const shareData = {
            title: `Receipt ${receipt.number}`,
            text,
          };

          if (
            typeof navigator.canShare === "function" &&
            typeof File === "function" &&
            window.jspdf &&
            typeof window.jspdf.jsPDF === "function"
          ) {
            const pdfBlob = createReceiptPdf(receipt).output("blob");
            const file = new File([pdfBlob], getReceiptFileName(receipt), {
              type: "application/pdf",
            });
            if (navigator.canShare({ files: [file] })) {
              shareData.files = [file];
            }
          }

          await navigator.share(shareData);
          actionStatus.textContent = shareData.files
            ? "Receipt PDF shared."
            : "Receipt details shared.";
          return;
        }

        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(text);
          actionStatus.textContent = "Receipt details copied. Paste them into a message to share.";
          return;
        }

        actionStatus.textContent = "Sharing is not supported in this browser.";
      } catch (error) {
        if (error && error.name === "AbortError") return;
        actionStatus.textContent = "Could not share the receipt. Please try again.";
        console.error("Receipt sharing failed:", error);
      }
    });
  }
}
