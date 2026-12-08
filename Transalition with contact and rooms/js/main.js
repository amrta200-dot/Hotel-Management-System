(function () {
  function init() {
    const languageKey = "royalHotelLanguage";
    let language = localStorage.getItem(languageKey) === "ar" ? "ar" : "en";
    const findElement = (selector, parent = document) => parent.querySelector(selector);
    const findElements = (selector, parent = document) => [...parent.querySelectorAll(selector)];
    // language
    function applyLanguage(nextLanguage) {
      language = nextLanguage === "ar" ? "ar" : "en";
      const dictionary = translations[language];
      document.documentElement.lang = language;
      document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
      localStorage.setItem(languageKey, language);
      findElements("[data-lang-toggle]").forEach((button) => {
        button.textContent = language === "ar" ? "EN" : "عربي";
        button.setAttribute("aria-label", dictionary["nav.languageLabel"]);
      });
      findElements("[data-i18n]").forEach((element) => { element.textContent = dictionary[element.dataset.i18n]; });
      findElements("[data-i18n-placeholder]").forEach((element) => { element.placeholder = dictionary[element.dataset.i18nPlaceholder]; });
      findElements("[data-i18n-alt]").forEach((element) => { element.alt = dictionary[element.dataset.i18nAlt]; });
      findElements("[data-i18n-title]").forEach((element) => { element.title = dictionary[element.dataset.i18nTitle]; });
      findElements("[data-error-key]").forEach((element) => { element.textContent = dictionary[element.dataset.errorKey]; });
      updateCharacterCount();
    }
    // validation
    const rules = {
      "full-name": (field) => {
        const value = field.value.trim();
        if (!value) return "form.required";
        if (!/^[A-Za-z\u0600-\u06FF\s]+$/.test(value)) return "form.nameLetters";
        return value.length < 3 || value.length > 50 ? "form.nameLength" : null;
      },
      email: (field) => {
        const value = field.value.trim();
        return !value ? "form.required" : (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : "form.emailInvalid");
      },
      "request-type": (field) => field.value ? null : "form.required",
      message: (field) => {
        const value = field.value.trim();
        return !value ? "form.required" : (value.length < 10 || value.length > 500 ? "form.messageLength" : null);
      },
      consent: (field) => field.checked ? null : "form.consentRequired",
      checkin: (field) => !field.value ? "form.required" : (field.value < dateString(new Date()) ? "booking.errorPast" : null),
      checkout: (field) => {
        const checkin = findElement("[name='checkin']", field.form);
        if (!field.value) return "form.required";
        return checkin.value && field.value <= checkin.value ? "booking.errorDates" : null;
      },
      guests: (field) => !field.value || Number(field.value) < 1 || Number(field.value) > 6 ? "booking.errorGuests" : null
    };
    function validateField(field) {
      return rules[field.name] ? rules[field.name](field) : null;
    }
    function renderError(field, key) {
      const error = document.querySelector('[data-error-for="' + field.id + '"]');
      if (!error) return;
      field.classList.toggle("is-invalid", Boolean(key));
      if (!key) {
        delete error.dataset.errorKey;
        error.textContent = "";
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
        return;
      }
      error.dataset.errorKey = key;
      error.textContent = translations[language][key];
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", error.id);
    }
    function checkField(field) {
      const key = validateField(field);
      renderError(field, key);
      return !key;
    }
    function watchForm(form) {
      const fields = findElements("input, select, textarea", form);
      fields.forEach((field) => {
        field.addEventListener("blur", () => { field.dataset.touched = "true"; checkField(field); });
        field.addEventListener("input", () => {
          if (field.id === "message") updateCharacterCount();
          if (field.dataset.touched) checkField(field);
        });
        field.addEventListener("change", () => { field.dataset.touched = "true"; checkField(field); });
      });
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        let invalidField = null;
        fields.forEach((field) => {
          field.dataset.touched = "true";
          if (!checkField(field) && !invalidField) invalidField = field;
        });
        if (invalidField) return invalidField.focus();
        if (form.id === "contact-form") handleContactSubmit(form);
        if (form.matches("[data-booking-form]")) handleBookingSubmit(form);
      });
    }
    // booking dates
    function dateString(date) { return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-"); }
    function nextDate(value) { const date = new Date(value + "T00:00:00"); date.setDate(date.getDate() + 1); return dateString(date); }
    function setupBooking(form) {
      const checkin = findElement("[name='checkin']", form);
      const checkout = findElement("[name='checkout']", form);
      const today = dateString(new Date());
      checkin.min = today;
      checkout.min = nextDate(today);
      if (!checkin.value) checkin.value = today;
      if (!checkout.value) checkout.value = nextDate(checkin.value);
      checkin.addEventListener("change", () => { checkout.min = nextDate(checkin.value); if (checkout.value <= checkin.value) checkout.value = checkout.min; if (checkin.dataset.touched) checkField(checkin); if (checkout.dataset.touched) checkField(checkout); });
    }
    // room filter
    function setupRoomFilter() {
      const buttons = findElements("[data-room-filter]");
      const rooms = findElements("[data-room-category]");
      buttons.forEach((button) => button.addEventListener("click", () => {
        buttons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        rooms.forEach((room) => room.classList.toggle("d-none", button.dataset.roomFilter !== "all" && room.dataset.roomCategory !== button.dataset.roomFilter));
      }));
    }
    // contact form
    function updateCharacterCount() {
      const message = findElement("#message");
      const counter = findElement("[data-character-count]");
      if (!message || !counter) return;
      const count = message.value.length;
      counter.textContent = language === "ar" ? count.toLocaleString("ar-EG") + " / ٥٠٠" : count + " / 500";
    }
    function handleContactSubmit(form) {
      const success = document.querySelector("[data-form-success]");
      form.reset();
      updateCharacterCount();
      success.classList.remove("d-none");
      success.focus();
    }
    function handleBookingSubmit(form) {
      const query = new URLSearchParams(new FormData(form)); window.location.href = "rooms.html?" + query.toString();
    }
    // effects
    function setupEffects() {
      document.documentElement.classList.add("js");
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches; if (reduced) document.documentElement.classList.add("reduce-motion");
      const items = findElements(".reveal");
      if (reduced || !window.IntersectionObserver) return items.forEach((item) => item.classList.add("is-visible"));
      const observer = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => { if (isIntersecting) { target.classList.add("is-visible"); observer.unobserve(target); } })); items.forEach((item) => observer.observe(item));
    }
    applyLanguage(language);
    findElements("[data-lang-toggle]").forEach((button) => button.addEventListener("click", () => applyLanguage(language === "ar" ? "en" : "ar")));
    findElements("[data-booking-form], #contact-form").forEach(watchForm);
    findElements("[data-booking-form]").forEach(setupBooking);
    setupRoomFilter();
    updateCharacterCount(); setupEffects();
  }
  init();
})();
