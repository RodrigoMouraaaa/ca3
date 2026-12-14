(() => {
  const panel = document.getElementById('cookie-notice');
  const home = panel.hasAttribute('data-home');
  const key = 'ca3-preview-privacy-v1';
  const analytics = panel.querySelector('#analytics');
  const replay = panel.querySelector('#replay');
  const status = panel.querySelector('[role=status]');
  function read() {
    try {
      const choice = JSON.parse(localStorage.getItem(key));
      return choice && typeof choice.analytics === 'boolean' &&
        typeof choice.replay === 'boolean' ? choice : null;
    } catch { return null; }
  }
  function display(choice) {
    analytics.checked = !!choice?.analytics;
    replay.checked = !!choice?.replay;
    panel.hidden = home && !!choice;
  }
  // Preview only: no external measurement or session recording.
  function save(choice) {
    try {
      localStorage.setItem(key,JSON.stringify(choice));
    } catch {
      status.textContent = 'Your browser blocked storage. Optional tools remain off on this page.';
      return;
    }
    display(choice);
    status.textContent = choice.analytics || choice.replay ? 'Preferences saved.' : 'Optional tools are off.';

  }
  panel.querySelector('#save-choice').onclick = () => save({analytics:analytics.checked,replay:replay.checked});
  panel.querySelector('#reject-optional-cookies').onclick = () => save({analytics:false,replay:false});
  panel.querySelector('#accept-optional-cookies').onclick = () => save({analytics:true,replay:true});
  const initial = read();
  display(initial);

  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) {
      if (home) location.reload();
      else display(read());
    }
  });
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    if (home) location.reload();
    else display(read());
  });
})();
