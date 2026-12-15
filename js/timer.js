/* ==========================================================================
   НАСТЯ • 7 МЕСЯЦЕВ ВМЕСТЕ
   js/timer.js — живой счётчик времени, которое мы уже вместе.

   Точка отсчёта: 16 мая 2026 года, 00:00 по нашему времени — МСК+4 (UTC+7).
   Месяцы считаются календарно: новый месяц начинается 16-го числа.
   Поэтому 16 декабря 2026 года в 00:00 по нашему времени таймер показывает
   ровно «7 месяцев 0 дней 0 часов 0 минут 0 секунд», а 15 декабря — ещё
   «6 месяцев 29 дней».
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     НАСТРОЙКИ ОТСЧЁТА
     Мы живём по времени МСК+4, то есть UTC+7.
     И старт, и «сейчас» считаются в этом поясе, поэтому таймер показывает
     одинаковые цифры на любом устройстве, даже если его часы настроены
     на другой часовой пояс.
     ------------------------------------------------------------------ */
  const TIMEZONE_OFFSET_HOURS = 7; // МСК (UTC+3) + 4 часа = UTC+7
  const TIMEZONE_OFFSET_MS = TIMEZONE_OFFSET_HOURS * 60 * 60 * 1000;

  // Точка отсчёта: 16 мая 2026 года, 00:00 по нашему времени (UTC+7).
  // Месяцы в JS считаются с нуля: 4 = май.
  const START = {
    year: 2026,
    month: 4,
    day: 16,
    hours: 0,
    minutes: 0,
    seconds: 0
  };

  // Абсолютный момент старта в миллисекундах эпохи.
  const START_MS = Date.UTC(
    START.year,
    START.month,
    START.day,
    START.hours,
    START.minutes,
    START.seconds
  ) - TIMEZONE_OFFSET_MS;

  const DAY_MS = 24 * 60 * 60 * 1000;

  // Формы слов для русского языка: [1, 2–4, 5–20 и 0]
  const WORD_FORMS = {
    months: ['месяц', 'месяца', 'месяцев'],
    days: ['день', 'дня', 'дней'],
    hours: ['час', 'часа', 'часов'],
    minutes: ['минута', 'минуты', 'минут'],
    seconds: ['секунда', 'секунды', 'секунд']
  };

  let pluralRules = null;

  try {
    if (typeof Intl !== 'undefined' && typeof Intl.PluralRules === 'function') {
      pluralRules = new Intl.PluralRules('ru-RU');
    }
  } catch (error) {
    pluralRules = null;
  }

  /**
   * Возвращает правильную форму слова для числа.
   * @param {number} value
   * @param {string[]} forms — [1, 2–4, 5–20]
   * @returns {string}
   */
  function pluralize(value, forms) {
    const n = Math.abs(Math.trunc(value));
    const mod100 = n % 100;
    const mod10 = n % 10;

    if (pluralRules) {
      const category = pluralRules.select(n);
      if (category === 'one') return forms[0];
      if (category === 'few') return forms[1];
      return forms[2];
    }

    if (mod100 >= 11 && mod100 <= 14) return forms[2];
    if (mod10 === 1) return forms[0];
    if (mod10 >= 2 && mod10 <= 4) return forms[1];
    return forms[2];
  }

  /**
   * Момент, когда с даты старта прошло ровно `months` календарных месяцев.
   * Например: 0 → 16 мая, 6 → 16 ноября, 7 → 16 декабря (00:00 по UTC+7).
   * Если в целевом месяце нет нужного числа, берётся последний день месяца.
   * @param {number} months
   * @returns {number} миллисекунды эпохи
   */
  function anniversaryMs(months) {
    const target = new Date(Date.UTC(START.year, START.month + months, 1));
    const year = target.getUTCFullYear();
    const month = target.getUTCMonth();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const day = Math.min(START.day, lastDay);

    return Date.UTC(year, month, day, START.hours, START.minutes, START.seconds) - TIMEZONE_OFFSET_MS;
  }

  /**
   * Считает, сколько времени прошло с 16 мая 2026 года (по нашему времени, UTC+7).
   * @param {number} nowMs — текущий момент в миллисекундах эпохи
   * @returns {{months: number, days: number, hours: number, minutes: number, seconds: number, totalDays: number, isFuture: boolean}}
   */
  function getElapsed(nowMs) {
    const diffMs = nowMs - START_MS;

    if (diffMs <= 0) {
      return {
        months: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        totalDays: 0,
        isFuture: diffMs < 0
      };
    }

    // 1. Сколько полных календарных месяцев уже прошло.
    //    «Сейчас» и старт переводим в наш пояс (UTC+7) и сравниваем по датам.
    const nowInZone = new Date(nowMs + TIMEZONE_OFFSET_MS);
    const startInZone = new Date(START_MS + TIMEZONE_OFFSET_MS);

    let months =
      (nowInZone.getUTCFullYear() - startInZone.getUTCFullYear()) * 12 +
      (nowInZone.getUTCMonth() - startInZone.getUTCMonth());

    if (months < 0) months = 0;

    // Если до ближайшей «годовщины» (16-го числа, 00:00) ещё не дошли —
    // берём предыдущий полный месяц. Так 15 декабря будет 6 месяцев 29 дней,
    // а 16 декабря в 00:00 — ровно 7 месяцев.
    let anchorMs = anniversaryMs(months);
    if (anchorMs > nowMs) {
      months -= 1;
      anchorMs = anniversaryMs(months);
    }

    // 2. Остаток после последней годовщины раскладываем на дни, часы, минуты, секунды.
    const restMs = nowMs - anchorMs;
    const totalSeconds = Math.floor(restMs / 1000);
    const seconds = totalSeconds % 60;
    const totalMinutes = Math.floor(totalSeconds / 60);
    const minutes = totalMinutes % 60;
    const totalHours = Math.floor(totalMinutes / 60);
    const hours = totalHours % 24;
    const days = Math.floor(totalHours / 24);

    // 3. Полные дни с самого старта — для подписи «N дней нашей истории».
    //    16 декабря 2026 года это 214 дней.
    const totalDays = Math.floor(diffMs / DAY_MS);

    return {
      months: months,
      days: days,
      hours: hours,
      minutes: minutes,
      seconds: seconds,
      totalDays: totalDays,
      isFuture: false
    };
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function initTimer() {
    const root = document.querySelector('[data-timer]');
    if (!root) return;

    const unitKeys = ['months', 'days', 'hours', 'minutes', 'seconds'];
    const valueEls = {};
    const labelEls = {};

    unitKeys.forEach(function (key) {
      valueEls[key] = root.querySelector('[data-unit="' + key + '"]');
      labelEls[key] = root.querySelector('[data-label="' + key + '"]');
    });

    const totalDaysEl = root.querySelector('#totalDays');
    const totalDaysLabelEl = root.querySelector('#totalDaysLabel');

    const previous = {
      months: null,
      days: null,
      hours: null,
      minutes: null,
      seconds: null,
      totalDays: null
    };

    function render(nowMs) {
      const elapsed = getElapsed(nowMs);

      const values = {
        months: String(elapsed.months),
        days: pad(elapsed.days),
        hours: pad(elapsed.hours),
        minutes: pad(elapsed.minutes),
        seconds: pad(elapsed.seconds)
      };

      unitKeys.forEach(function (key) {
        const valueEl = valueEls[key];
        const labelEl = labelEls[key];

        if (valueEl && previous[key] !== values[key]) {
          valueEl.textContent = values[key];
          previous[key] = values[key];
        }

        if (labelEl) {
          const label = pluralize(Number(values[key]), WORD_FORMS[key]);
          if (labelEl.textContent !== label) {
            labelEl.textContent = label;
          }
        }
      });

      if (totalDaysEl && previous.totalDays !== elapsed.totalDays) {
        totalDaysEl.textContent = String(elapsed.totalDays);
        previous.totalDays = elapsed.totalDays;
      }

      if (totalDaysLabelEl) {
        totalDaysLabelEl.textContent = pluralize(elapsed.totalDays, WORD_FORMS.days);
      }
    }

    function tick() {
      render(Date.now());
    }

    // Выравниваем обновление по границе секунды, чтобы цифры не «отставали».
    function scheduleNextTick() {
      const delay = 1000 - (Date.now() % 1000) + 15;
      window.setTimeout(function () {
        tick();
        scheduleNextTick();
      }, delay);
    }

    tick();
    scheduleNextTick();

    // Если вкладка была свёрнута — сразу обновляем значения при возвращении.
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) tick();
    });

    window.addEventListener('focus', tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTimer);
  } else {
    initTimer();
  }
})();
