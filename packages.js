(() => {
  'use strict';
  const section = document.getElementById('section-packages');
  const dialog = section.querySelector('dialog');
  const dock = section.querySelector('.pkg-dock');
  let source;

  function label(button, name, action) {
    button.title = action;
    button.setAttribute('aria-label', name + ' ' + action);
  }

  function minimize(card, name, value) {
    const control = card.querySelector('[data-action="min"]');
    card.querySelector('.pkg-content').hidden = value;
    card.classList.toggle('pkg-folded', value);
    control.setAttribute('aria-expanded', String(!value));
    label(control, name, value ? '펼치기' : '최소화');
  }

  function enlarge(card, name) {
    source = card;
    // Keep the original in place so the full-height iframe does not shrink.
    const copy = card.cloneNode(true);
    for (const node of copy.querySelectorAll('[id]')) node.id += '-zoom';
    copy.setAttribute('aria-labelledby', copy.querySelector('h3').id);
    copy.querySelector('[data-action="min"]').setAttribute('aria-controls', copy.querySelector('.pkg-content').id);
    minimize(copy, name, false);
    label(copy.querySelector('[data-action="max"]'), name, '원래 크기로');
    dialog.replaceChildren(copy);
    dialog.setAttribute('aria-label', name);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function hide(card, name) {
    card.hidden = true;
    const restore = document.createElement('button');
    restore.type = 'button';
    restore.textContent = name + ' 다시 열기';
    restore.onclick = () => {
      restore.remove();
      dock.hidden = !dock.childElementCount;
      card.hidden = false;
      minimize(card, name, false);
      card.querySelector('[data-action="min"]').focus();
    };
    dock.append(restore);
    dock.hidden = false;
    restore.focus({preventScroll:true});
  }

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  section.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const zoomed = dialog.contains(button);
    const card = zoomed ? source : button.closest('.pkg-window');
    const name = card.querySelector('h3').textContent;
    if (zoomed) dialog.close();
    switch (button.dataset.action) {
      case 'min':
        minimize(card, name, zoomed || !card.classList.contains('pkg-folded'));
        card.querySelector('[data-action="min"]').focus({preventScroll:true});
        break;
      case 'max':
        if (!zoomed) enlarge(card, name);
        else minimize(card, name, false);
        break;
      case 'close':
        hide(card, name);
        break;
    }
  });
})();
