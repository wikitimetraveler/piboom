(function () {
  'use strict';

  var QUESTION = 'How does Developer Connect OAuth work for a Pipeline query?';

  function selectQuestion() {
    var node = document.getElementById('workDemoQuestion');
    if (!node || !window.getSelection) return;
    var range = document.createRange();
    range.selectNodeContents(node);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function fallbackCopy() {
    selectQuestion();
    try {
      return document.execCommand('copy');
    } catch (_) {
      return false;
    }
  }

  function copyQuestion() {
    var status = document.getElementById('workDemoCopyStatus');
    var done = function (ok) {
      if (!status) return;
      if (ok) {
        status.textContent = 'Copied';
        return;
      }
      selectQuestion();
      status.textContent = 'Question selected — press Ctrl+C';
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(QUESTION).then(
        function () { done(true); },
        function () { done(fallbackCopy()); }
      );
      return;
    }

    done(fallbackCopy());
  }

  function init() {
    var btn = document.getElementById('workDemoCopyQuestion');
    if (btn) btn.addEventListener('click', copyQuestion);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
