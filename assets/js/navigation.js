(() => {
  const button = document.querySelector('.rm-toggle');
  const nav = button.closest('nav');
  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Close' : 'Menu';
  }
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target)) setOpen(false);
  });
  matchMedia('(max-width:640px)').addEventListener('change', () => setOpen(false));
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setOpen(false)));
  nav.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) setOpen(false);
  });
  const skip=document.querySelector('.rm-skip');
  if(skip)skip.href=location.href.split('#')[0]+'#content';
  button.hidden = false;
})();
