(function () {
  'use strict';

  const READY_EVENT = 'pfCateringPartialsReady';
  let isFormBound = false;
  let statusTimer = null;

  function bindBookingForm() {
    if (isFormBound) return;
    const bookingForm = document.querySelector('.booking-form');
    const status = document.querySelector('.form-status');
    if (!bookingForm || !status) return;

    bookingForm.addEventListener('submit', function (evt) {
      evt.preventDefault();
      status.textContent = 'Request received — this is a demo form. Replace with a real endpoint when ready.';
      status.classList.add('visible');
      bookingForm.reset();
      if (statusTimer) {
        clearTimeout(statusTimer);
      }
      statusTimer = window.setTimeout(function () {
        status.classList.remove('visible');
      }, 5200);
    });

    isFormBound = true;
  }

  function onReady() {
    bindBookingForm();
  }

  document.addEventListener('DOMContentLoaded', onReady);

  if (window.pfCateringPartialsReady) {
    window.pfCateringPartialsReady.then(onReady);
  } else {
    window.addEventListener(READY_EVENT, onReady);
  }
})();
