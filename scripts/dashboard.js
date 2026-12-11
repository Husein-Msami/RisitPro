window.initMobileMenu();

const chartElement = document.querySelector("#invoice-trend-chart");
const rootStyles = getComputedStyle(document.documentElement);
const chartColors = {
  primary: rootStyles.getPropertyValue("--primary").trim(),
  success: rootStyles.getPropertyValue("--success").trim(),
  warning: rootStyles.getPropertyValue("--warning").trim(),
  danger: rootStyles.getPropertyValue("--danger").trim(),
  border: rootStyles.getPropertyValue("--border").trim(),
  muted: rootStyles.getPropertyValue("--muted").trim(),
  card: rootStyles.getPropertyValue("--card").trim(),
};
const currencyFormatter = new Intl.NumberFormat("en-TZ", {
  style: "currency",
  currency: "TZS",
  maximumFractionDigits: 0,
});
const compactNumberFormatter = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const invoiceTrendChart = new ApexCharts(chartElement, {
  chart: {
    type: "area",
    height: 320,
    fontFamily: "Google Sans Flex, sans-serif",
    toolbar: { show: false },
    zoom: { enabled: false },
    dropShadow: {
      enabled: true,
      top: 2,
      left: 0,
      blur: 5,
      color: chartColors.primary,
      opacity: 0.3,
    },
  },
  series: [{ name: "Income", data: [2100000, 2600000, 3100000, 3300000, 3900000, 4300000] }],
  colors: [chartColors.primary],
  stroke: {
    curve: "smooth",
    width: 3,
  },
  fill: {
    type: "gradient",
    gradient: {
      shade: "light",
      type: "vertical",
      shadeIntensity: 0.25,
      gradientToColors: [chartColors.primary],
      opacityFrom: 0.3,
      opacityTo: 0.02,
      stops: [0, 85, 100],
    },
  },
  markers: {
    size: 4,
    strokeWidth: 0,
    hover: { size: 6 },
  },
  dataLabels: { enabled: false },
  grid: {
    borderColor: chartColors.border,
    strokeDashArray: 4,
    padding: { left: 8, right: 12 },
  },
  xaxis: {
    categories: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { colors: [chartColors.muted] } },
  },
  yaxis: {
    labels: {
      formatter: (value) => compactNumberFormatter.format(value),
      style: { colors: [chartColors.muted] },
    },
  },
  tooltip: {
    theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
    y: {
      formatter: (value) => currencyFormatter.format(value),
    },
  },
  legend: {
    show: false,
  },
  responsive: [
    {
      breakpoint: 688,
      options: {
        chart: { height: 280 },
        grid: { padding: { left: 0, right: 0 } },
      },
    },
  ],
});

invoiceTrendChart.render();

const invoiceStatusChart = new ApexCharts(
  document.querySelector("#invoice-status-chart"),
  {
    chart: {
      type: "pie",
      height: 300,
      fontFamily: "Google Sans Flex, sans-serif",
      toolbar: { show: false },
    },
    labels: ["Paid", "Pending", "Overdue"],
    series: [58, 27, 15],
    colors: [chartColors.success, chartColors.warning, chartColors.danger],
    stroke: {
      width: 3,
      colors: [chartColors.card],
    },
    dataLabels: { enabled: false },
    legend: {
      position: "bottom",
      horizontalAlign: "center",
      fontSize: "11px",
      labels: { colors: chartColors.muted },
      markers: { width: 8, height: 8 },
      itemMargin: { horizontal: 8, vertical: 2 },
      formatter: (name, options) =>
        `${name} (${options.w.globals.series[options.seriesIndex]}%)`,
    },
    tooltip: {
      theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
      y: {
        formatter: (value) => `${value}%`,
      },
    },
    responsive: [
      {
        breakpoint: 688,
        options: {
          chart: { height: 270 },
          legend: {
            fontSize: "10px",
            itemMargin: { horizontal: 4, vertical: 2 },
          },
        },
      },
    ],
  },
);

invoiceStatusChart.render();
