window.initMobileMenu();

const rootStyles = getComputedStyle(document.documentElement);
const reportChartColors = {
  success: rootStyles.getPropertyValue("--success").trim(),
  warning: rootStyles.getPropertyValue("--warning").trim(),
  border: rootStyles.getPropertyValue("--border").trim(),
  muted: rootStyles.getPropertyValue("--muted").trim(),
};

const reportChartOptions = {
  chart: {
    type: "bar",
    height: 300,
    fontFamily: "Google Sans Flex, sans-serif",
    toolbar: { show: false },
  },
  plotOptions: {
    bar: {
      horizontal: false,
      columnWidth: "55%",
      borderRadius: 4,
    },
  },
  dataLabels: { enabled: false },
  xaxis: {
    categories: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { colors: reportChartColors.muted } },
  },
  yaxis: {
    min: 0,
    tickAmount: 5,
    labels: { style: { colors: reportChartColors.muted } },
  },
  grid: {
    borderColor: reportChartColors.border,
    strokeDashArray: 4,
  },
  tooltip: {
    theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  },
};

const completedTasksChart = new ApexCharts(
  document.querySelector("#completed-tasks-chart"),
  {
    ...reportChartOptions,
    series: [{ name: "Completed", data: [12, 19, 8, 15, 22] }],
    colors: [reportChartColors.success],
  },
);

const pendingTasksChart = new ApexCharts(
  document.querySelector("#pending-tasks-chart"),
  {
    ...reportChartOptions,
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: "55%",
        borderRadius: 4,
      },
    },
    series: [{ name: "Pending", data: [5, 3, 10, 7, 2] }],
    colors: [reportChartColors.warning],
  },
);

completedTasksChart.render();
pendingTasksChart.render();
