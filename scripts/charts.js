/* ==========================================================================
   Verdant Charts Module — scripts/charts.js
   Renders responsive ApexCharts visualizations and adapts live to Dark/Light
   mode switches and newly logged eco-activities.
   ========================================================================== */

(function (window, document) {
  'use strict';

  var categoryChart = null;
  var monthlyChart = null;
  var detailCompareChart = null;

  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function themeColors() {
    var dark = isDark();
    return {
      text: dark ? '#b8cfc4' : '#516860',
      grid: dark ? 'rgba(183, 228, 199, 0.12)' : 'rgba(16, 46, 36, 0.08)',
      tooltipTheme: dark ? 'dark' : 'light',
      palette: ['#1f7a58', '#d96b4f', '#d99429', '#1c858b']
    };
  }

  function renderCategoryDonut() {
    var el = document.querySelector('#ecoCategoryChart');
    if (!el || typeof window.ApexCharts === 'undefined') return;

    var activities = window.VerdantApp ? window.VerdantApp.getActivities() : [];
    var totals = { Transport: 0, Food: 0, Energy: 0, Waste: 0 };
    activities.forEach(function (a) {
      if (totals.hasOwnProperty(a.category)) {
        totals[a.category] += Number(a.co2Kg || 0);
      }
    });

    var tc = themeColors();
    var options = {
      series: [
        Number(totals.Transport.toFixed(1)),
        Number(totals.Food.toFixed(1)),
        Number(totals.Energy.toFixed(1)),
        Number(totals.Waste.toFixed(1))
      ],
      labels: ['Transport', 'Plant Food', 'Home Energy', 'Zero Waste'],
      colors: tc.palette,
      chart: {
        type: 'donut',
        width: '100%',
        height: 295,
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        background: 'transparent'
      },
      stroke: {
        width: 3,
        colors: [isDark() ? '#11211b' : '#ffffff']
      },
      plotOptions: {
        pie: {
          donut: {
            size: '68%',
            labels: {
              show: true,
              name: { color: tc.text, fontSize: '13px' },
              value: {
                color: isDark() ? '#eaf4ee' : '#102820',
                fontSize: '20px',
                fontWeight: 700,
                formatter: function (v) { return Number(v).toFixed(1) + ' kg'; }
              },
              total: {
                show: true,
                label: 'This Month',
                color: tc.text,
                formatter: function (w) {
                  var sum = w.globals.seriesTotals.reduce(function (a, b) { return a + b; }, 0);
                  return sum.toFixed(1) + ' kg';
                }
              }
            }
          }
        }
      },
      dataLabels: { enabled: false },
      legend: {
        position: 'bottom',
        labels: { colors: tc.text },
        markers: { radius: 6 }
      },
      tooltip: {
        theme: tc.tooltipTheme,
        y: {
          formatter: function (val) { return val.toFixed(1) + ' kg CO₂ saved'; }
        }
      }
    };

    if (categoryChart) {
      categoryChart.destroy();
    }
    categoryChart = new window.ApexCharts(el, options);
    categoryChart.render();
  }

  function renderMonthlyBar() {
    var el = document.querySelector('#ecoMonthlyChart');
    if (!el || typeof window.ApexCharts === 'undefined') return;

    var activities = window.VerdantApp ? window.VerdantApp.getActivities() : [];
    var novSum = activities.reduce(function (s, a) { return s + Number(a.co2Kg || 0); }, 0);
    var tc = themeColors();

    var options = {
      series: [
        {
          name: 'CO₂ Saved (kg)',
          data: [24.5, 29.0, 33.4, 31.2, 38.6, 41.0, Number(novSum.toFixed(1))]
        },
        {
          name: 'Monthly Goal (kg)',
          data: [25, 28, 30, 32, 35, 38, 42]
        }
      ],
      colors: ['#2d936c', '#d96b4f'],
      chart: {
        type: 'bar',
        width: '100%',
        height: 310,
        toolbar: { show: false },
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        background: 'transparent'
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '52%',
          borderRadius: 7
        }
      },
      dataLabels: { enabled: false },
      stroke: { show: true, width: 3, colors: ['transparent'] },
      xaxis: {
        categories: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
        labels: { style: { colors: tc.text } },
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: {
        title: { text: 'kg CO₂ avoided', style: { color: tc.text, fontWeight: 500 } },
        labels: { style: { colors: tc.text } }
      },
      grid: {
        borderColor: tc.grid,
        strokeDashArray: 4
      },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        labels: { colors: tc.text }
      },
      tooltip: {
        theme: tc.tooltipTheme,
        y: {
          formatter: function (val) { return val + ' kg CO₂'; }
        }
      }
    };

    if (monthlyChart) {
      monthlyChart.destroy();
    }
    monthlyChart = new window.ApexCharts(el, options);
    monthlyChart.render();
  }

  function renderDetailCompare() {
    var el = document.querySelector('#detailCompareChart');
    if (!el || typeof window.ApexCharts === 'undefined') return;

    var item = window.VerdantCurrentDetail || { co2Kg: 3.4, category: 'Transport' };
    var baseline = Number((item.co2Kg * 1.45).toFixed(1));
    var actual = Number((baseline - item.co2Kg).toFixed(1));
    var tc = themeColors();

    var options = {
      series: [{
        name: 'Emissions (kg CO₂)',
        data: [baseline, actual]
      }],
      colors: ['#d96b4f', '#2d936c'],
      chart: {
        type: 'bar',
        width: '100%',
        height: 220,
        toolbar: { show: false },
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        background: 'transparent'
      },
      plotOptions: {
        bar: {
          horizontal: true,
          distributed: true,
          borderRadius: 8,
          barHeight: '52%'
        }
      },
      dataLabels: {
        enabled: true,
        formatter: function (val) { return val + ' kg CO₂'; },
        style: { colors: ['#ffffff'], fontWeight: 600 }
      },
      legend: { show: false },
      xaxis: {
        categories: ['Conventional Baseline', 'Your Eco Choice'],
        labels: { style: { colors: tc.text } }
      },
      yaxis: {
        labels: { style: { colors: tc.text, fontWeight: 600 } }
      },
      grid: { borderColor: tc.grid, strokeDashArray: 4 },
      tooltip: { theme: tc.tooltipTheme }
    };

    if (detailCompareChart) {
      detailCompareChart.destroy();
    }
    detailCompareChart = new window.ApexCharts(el, options);
    detailCompareChart.render();
  }

  function renderAll() {
    renderCategoryDonut();
    renderMonthlyBar();
    renderDetailCompare();
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderAll();
  });

  window.addEventListener('verdant:themechange', renderAll);
  window.addEventListener('verdant:activitieschanged', renderAll);
})(window, document);
