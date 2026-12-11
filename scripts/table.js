const grid = document.querySelector("#grid-footers");

if (grid) {
  const initializeGrid = async () => {
    await customElements.whenDefined("wa-data-grid");
    await grid.updateComplete;

    const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
    grid.data = [
      { id: 1, item: "Design sprint", hours: 24, rate: 150 },
      { id: 2, item: "Component library", hours: 80, rate: 165 },
      { id: 3, item: "Accessibility audit", hours: 16, rate: 140 },
      { id: 4, item: "Documentation", hours: 12, rate: 120 },
    ];
    grid.columns = [
      { field: "item", label: "Item", footer: "Total", flex: 2, minWidth: 180 },
      {
        field: "hours",
        label: "Hours",
        align: "end",
        width: 110,
        footer: (rows) => String(rows.reduce((sum, row) => sum + row.hours, 0)),
      },
      {
        field: "rate",
        label: "Rate",
        align: "end",
        width: 120,
        formatter: (value) => currency.format(value),
      },
      {
        id: "amount",
        label: "Amount",
        align: "end",
        width: 130,
        formatter: (value, row) => currency.format(row.hours * row.rate),
        footer: (rows) =>
          currency.format(rows.reduce((sum, row) => sum + row.hours * row.rate, 0)),
      },
    ];
  };

  initializeGrid();
}
