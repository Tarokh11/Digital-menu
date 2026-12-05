(() => {
  const format = new Intl.NumberFormat('fa-IR');
  const money = (amount) => `${format.format(amount)} تومان`;
  const cart = new Map();
  const products = new Map();
  const dock = document.querySelector('.jam-order-dock');
  const dialog = document.querySelector('#jam-cart');
  const sizeDialog = document.querySelector('#jam-grid-sizes');
  const descriptionDialog = document.querySelector('#jam-grid-description');
  let restoreSizes;
  const form = document.querySelector('#jam-order-form');
  const label = document.querySelector('#jam-order-label');
  const submit = document.querySelector('#jam-order-submit');
  const list = document.querySelector('#jam-cart-items');
  const count = document.querySelector('#jam-cart-count');
  const total = document.querySelector('#jam-cart-total');
  const status = document.querySelector('#jam-order-status');
  const announcement = document.querySelector('#jam-order-announcement');
  const controls = [];
  let token;

  function element(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }

  function update(id, change) {
    if (form.hasAttribute('aria-busy')) return;
    const quantity = (cart.get(id) || 0) + change;
    if (quantity > 20 || (!cart.has(id) && cart.size >= 30)) {
      announcement.textContent = status.textContent = 'به حداکثر تعداد مجاز رسیده‌اید.';
      return;
    }
    if (quantity > 0) cart.set(id, quantity);
    else cart.delete(id);
    token = undefined;
    status.textContent = '';
    announcement.textContent = `${products.get(id).name}، تعداد در سبد: ${format.format(Math.max(0, quantity))}`;
    render();
  }

  function adjust(id, change, quantity) {
    const button = element('button', change > 0 ? '+' : '−');
    button.type = 'button';
    button.className = 'jam-order-control';
    button.dataset.adjust = `${id}:${change}`;
    button.setAttribute('aria-label', `${change > 0 ? 'افزودن' : 'کم کردن'} ${products.get(id).name}`);
    button.disabled = form.hasAttribute('aria-busy') || (change > 0 && quantity >= 20);
    button.addEventListener('click', () => update(id, change));
    return button;
  }

  function render() {
    const focused = document.activeElement?.dataset.adjust;
    let quantitySum = 0;
    let priceSum = 0;
    list.replaceChildren();
    for (const [id, quantity] of cart) {
      const product = products.get(id);
      quantitySum += quantity;
      priceSum += product.price * quantity;
      const row = element('li', '');
      row.className = 'jam-order-row';
      const text = element('div', '');
      text.append(element('strong', product.name), element('small', money(product.price * quantity)));
      const stepper = element('div', '');
      stepper.className = 'jam-order-stepper';
      stepper.append(adjust(id, -1, quantity), element('span', format.format(quantity)), adjust(id, 1, quantity));
      row.append(text, stepper);
      list.append(row);
    }
    if (!cart.size) list.append(element('li', 'سبد سفارش خالی است.'));
    count.textContent = format.format(quantitySum);
    total.textContent = money(priceSum);
    dock.hidden = cart.size === 0;
    submit.disabled = cart.size === 0 || form.hasAttribute('aria-busy');
    if (focused && dialog.open) {
      const next = Array.from(list.querySelectorAll('button')).find((button) => button.dataset.adjust === focused);
      (next && !next.disabled ? next : document.querySelector('#jam-cart-close')).focus();
    }
  }

  function openCart() {
    form.hidden = false;
    status.textContent = '';
    dialog.showModal();
  }

  function bindAddButton(button, id, name, price) {
    products.set(id, { name, price });
    button.addEventListener('click', () => {
      if (sizeDialog?.open && sizeDialog.contains(button)) sizeDialog.close();
      const wasEmpty = cart.size === 0;
      update(id, 1);
      if (wasEmpty && cart.size > 0) openCart();
    });
    controls.push(button);
  }

  for (const card of document.querySelectorAll('[data-nova-card][data-order-id]')) {
    const id = card.dataset.orderId;
    const name = card.querySelector('h3').textContent.trim();
    const price = Number(card.querySelector('.nova-product-price strong').textContent
      .replace(/[۰-۹]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)).replace(/\D/g, ''));
    const button = element('button', 'افزودن');
    button.type = 'button';
    button.className = 'jam-order-control jam-order-add';
    button.setAttribute('aria-label', `افزودن ${name} به سبد`);
    bindAddButton(button, id, name, price);
    card.querySelector('.nova-product-price').append(button);
  }

  for (const button of document.querySelectorAll('[data-order-option]')) {
    bindAddButton(button, button.dataset.orderOption, button.dataset.optionName, Number(button.dataset.optionPrice));
  }

  for (const card of document.querySelectorAll('[data-order-volumes]')) {
    const toggle = card.querySelector('.jam-order-volume-toggle');
    const sizes = document.getElementById(toggle.getAttribute('aria-controls'));
    function toggleSizes() {
      if (sizeDialog) {
        sizeDialog.querySelector('h2').textContent = card.querySelector('h3').textContent.trim();
        sizeDialog.querySelector('.jam-grid-size-list').append(sizes);
        sizes.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        restoreSizes = () => {
          sizes.hidden = true;
          card.append(sizes);
          toggle.setAttribute('aria-expanded', 'false');
        };
        sizeDialog.showModal();
        return;
      }
      sizes.hidden = !sizes.hidden;
      toggle.setAttribute('aria-expanded', String(!sizes.hidden));
    }
    if (sizeDialog) {
      toggle.setAttribute('aria-haspopup', 'dialog');
      toggle.setAttribute('aria-controls', sizeDialog.id);
    }
    toggle.addEventListener('click', toggleSizes);
    card.addEventListener('click', (event) => {
      if (event.target.closest('details, .jam-order-volumes, button, a') || window.getSelection()?.toString()) return;
      toggleSizes();
    });
  }

  if (descriptionDialog) {
    const dialogTitle = descriptionDialog.querySelector('h2');
    const dialogText = descriptionDialog.querySelector('.jam-grid-description-text');

    for (const card of document.querySelectorAll('[data-nova-card]')) {
      const price = card.querySelector('.nova-product-price');
      const action = price.querySelector('.jam-order-add, .jam-order-volume-toggle');
      if (action) price.after(action);

      const details = card.querySelector('.jam-grid-description');
      const description = details?.querySelector('.nova-product-description')?.textContent.trim();
      if (!description) continue;

      const heading = card.querySelector('h3');
      const name = heading.textContent.trim();
      const openDescription = () => {
        dialogTitle.textContent = name;
        dialogText.textContent = description;
        descriptionDialog.showModal();
      };
      const titleButton = element('button', '');
      titleButton.type = 'button';
      titleButton.className = 'jam-grid-title';
      titleButton.setAttribute('aria-haspopup', 'dialog');
      titleButton.append(...heading.childNodes);
      heading.append(titleButton);
      titleButton.addEventListener('click', openDescription);

      const image = card.querySelector('.nova-product-image');
      if (image) {
        const imageButton = element('button', '');
        imageButton.type = 'button';
        imageButton.className = 'jam-grid-image-trigger';
        imageButton.setAttribute('aria-label', `توضیحات ${name}`);
        imageButton.setAttribute('aria-haspopup', 'dialog');
        imageButton.addEventListener('click', openDescription);
        image.append(imageButton);
      }
      details.hidden = true;
    }
  }

  if (sizeDialog) {
    sizeDialog.querySelector('.jam-grid-sizes-close').addEventListener('click', () => sizeDialog.close());
    sizeDialog.addEventListener('close', () => {
      restoreSizes?.();
      restoreSizes = undefined;
    });
  }

  document.querySelector('#jam-cart-open').addEventListener('click', openCart);
  document.querySelector('#jam-order-continue').addEventListener('click', () => dialog.close());
  document.querySelector('#jam-cart-close').addEventListener('click', () => dialog.close());
  label.addEventListener('input', () => { token = undefined; });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!cart.size || form.hasAttribute('aria-busy')) return;
    const items = Array.from(cart, ([id, quantity]) => ({ id, quantity }));
    token ||= crypto.randomUUID();
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'در حال ثبت سفارش…';
    label.disabled = true;
    controls.forEach((button) => { button.disabled = true; });
    render();
    try {
      const response = await fetch('./api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, label: label.value.trim(), items }),
      });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.error || 'سفارش ثبت نشد. دوباره تلاش کنید.';
        return;
      }
      cart.clear();
      token = undefined;
      form.reset();
      form.hidden = true;
      status.textContent = `سفارش شمارهٔ ${format.format(result.number)} ثبت شد.`;
      document.querySelector('#jam-cart-close').focus();
    } catch {
      status.textContent = 'پاسخ ثبت سفارش دریافت نشد. دوباره تلاش کنید.';
    } finally {
      form.removeAttribute('aria-busy');
      label.disabled = false;
      controls.forEach((button) => { button.disabled = false; });
      render();
    }
  });
  render();
})();
