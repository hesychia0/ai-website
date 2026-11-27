/* ==========================================================================
   Verdant Eco Guides & Calculator — scripts/calculator.js
   Powers the interactive carbon-savings calculator, live FAQ filtering,
   and client-side validated feedback form on guides.html.
   ========================================================================== */

(function (window, document) {
  'use strict';

  function initCalculator() {
    var bikeRange = document.getElementById('calcBikeKm');
    var mealRange = document.getElementById('calcPlantMeals');
    var washRange = document.getElementById('calcColdWash');
    var transitRange = document.getElementById('calcTransitDays');

    if (!bikeRange || !mealRange || !washRange || !transitRange) return;

    function update() {
      var bike = Number(bikeRange.value);
      var meals = Number(mealRange.value);
      var wash = Number(washRange.value);
      var transit = Number(transitRange.value);

      document.getElementById('calcBikeVal').textContent = bike + ' km/wk';
      document.getElementById('calcMealsVal').textContent = meals + ' meals/wk';
      document.getElementById('calcWashVal').textContent = wash + ' loads/wk';
      document.getElementById('calcTransitVal').textContent = transit + ' days/wk';

      /* Evidence-based emission factors (kg CO2e saved per week) */
      var weeklyKg = (bike * 0.21) + (meals * 1.6) + (wash * 0.65) + (transit * 2.4);
      var yearlyKg = weeklyKg * 52;
      var treesEq = yearlyKg / 21.0;

      document.getElementById('calcWeeklyOut').textContent = weeklyKg.toFixed(1) + ' kg';
      document.getElementById('calcYearlyOut').textContent = Math.round(yearlyKg).toLocaleString() + ' kg CO₂ / yr';
      document.getElementById('calcTreesOut').textContent = treesEq.toFixed(1) + ' mature trees';

      var tierEl = document.getElementById('calcTierBadge');
      if (tierEl) {
        if (yearlyKg >= 1200) {
          tierEl.textContent = 'Climate Steward Tier';
        } else if (yearlyKg >= 650) {
          tierEl.textContent = 'Green Trailblazer Tier';
        } else {
          tierEl.textContent = 'Eco Starter Tier';
        }
      }
    }

    [bikeRange, mealRange, washRange, transitRange].forEach(function (inp) {
      inp.addEventListener('input', update);
    });

    update();
  }

  function initFaqFilter() {
    var search = document.getElementById('faqSearchInput');
    var items = document.querySelectorAll('#ecoFaqAccordion .accordion-item');
    var emptyMsg = document.getElementById('faqEmptyState');
    if (!search || !items.length) return;

    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      var visible = 0;
      items.forEach(function (item) {
        var text = item.textContent.toLowerCase();
        var show = !q || text.indexOf(q) !== -1;
        item.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      if (emptyMsg) {
        emptyMsg.style.display = visible === 0 ? 'block' : 'none';
      }
    });
  }

  function initFeedbackForm() {
    var form = document.getElementById('ecoFeedbackForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('fbName');
      var email = document.getElementById('fbEmail');
      var topic = document.getElementById('fbTopic');
      var message = document.getElementById('fbMessage');

      var valid = true;

      [name, email, message].forEach(function (field) {
        field.classList.remove('is-invalid', 'is-valid');
      });

      if (!name.value.trim() || name.value.trim().length < 2) {
        name.classList.add('is-invalid');
        valid = false;
      } else {
        name.classList.add('is-valid');
      }

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email.value.trim())) {
        email.classList.add('is-invalid');
        valid = false;
      } else {
        email.classList.add('is-valid');
      }

      if (!message.value.trim() || message.value.trim().length < 10) {
        message.classList.add('is-invalid');
        valid = false;
      } else {
        message.classList.add('is-valid');
      }

      if (!valid) {
        if (window.VerdantApp) {
          window.VerdantApp.showToast('Please fix the highlighted form fields.', 'bi-exclamation-circle-fill');
        }
        return;
      }

      var successAlert = document.getElementById('fbSuccessAlert');
      if (successAlert) {
        successAlert.classList.remove('d-none');
        successAlert.querySelector('[data-fb-topic]').textContent = topic.value;
      }

      form.reset();
      [name, email, message].forEach(function (field) {
        field.classList.remove('is-valid');
      });

      if (window.VerdantApp) {
        window.VerdantApp.showToast('Thank you! Your eco guide suggestion was received.', 'bi-send-check-fill');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCalculator();
    initFaqFilter();
    initFeedbackForm();
  });
})(window, document);
