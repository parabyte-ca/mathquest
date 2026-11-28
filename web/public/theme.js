// Applies the caregiver's chosen theme (Light or Dark) before the page is drawn, so there is no flash of the wrong colours.
// "System" is the default and sets nothing: the page then follows the device. The student pages keep their own colours.
(function () {
  try {
    var t = localStorage.getItem('mq_theme');
    if ((t === 'light' || t === 'dark') && !/^\/app\/(student|learn)/.test(location.pathname)) document.documentElement.setAttribute('data-theme', t);
  } catch (e) { /* no storage: the page follows the device */ }
})();
