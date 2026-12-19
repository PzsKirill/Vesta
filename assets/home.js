const header = document.querySelector('#header');
const hero = document.querySelector('.hero');
const headerScrim = document.querySelector('[data-header-scrim]');
const menuProducts = header.querySelector('[data-menu-products]');
const menuFeatured = header.querySelector('[data-menu-featured]');
const menuConcerns = [...header.querySelectorAll('[data-menu-concern]')];
const bestSellers = document.querySelector('#best-sellers');
const productGrid = document.querySelector('.product-grid');
const concernCard = productGrid.querySelector('[data-concern-card]');
const concernCardImage = concernCard.querySelector('img');
const productCards = [...productGrid.querySelectorAll('[data-product]')];
const filterCards = [...productCards, concernCard];
const shopAllButton = bestSellers.querySelector('.shop-all .button');
const productById = new Map(productCards.map(card => [card.dataset.product, card]));
const productNames = new Map(Object.entries(headerCatalogue));
for (const [id, card] of productById) productNames.set(id, productName(card));
const filters = [...document.querySelectorAll('[data-concern]')];
const tablet = matchMedia('(720px <= width <= 1100px)');
const stickyHeader = matchMedia('(min-width: 720px)');
const desktopNav = matchMedia('(min-width: 1101px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionEase = 'cubic-bezier(.22, 1, .36, 1)';
const filterTiming = { duration: 360, easing: motionEase };
const reviewGrid = document.querySelector('.review-grid');
const reviewDots = [...document.querySelectorAll('[data-review]')];
const reviews = [...reviewGrid.querySelectorAll('.review')];
const proofNotes = document.querySelector('.proof-notes');
const proofDetails = [...proofNotes.querySelectorAll('.proof-note')];
const proofControls = [...document.querySelectorAll('[data-proof]')];
const search = document.querySelector('#catalogue-search');
const marketForms = [...document.querySelectorAll('[data-market-form]')];
const drawer = document.querySelector('#menu-dialog');
const drawerScreens = [...drawer.querySelectorAll('[data-menu-screen]')];
const cartDrawer = document.querySelector('#cart-dialog');
const cartList = cartDrawer.querySelector('[data-cart-items]');
const cartLineTemplate = document.querySelector('#cart-line-template');
const cartDiscount = cartDrawer.querySelector('[data-cart-discount]');
const discountStatus = cartDrawer.querySelector('[data-cart-discount-status]');
const checkoutStatus = cartDrawer.querySelector('[data-cart-checkout-status]');
const cartCount = document.querySelector('[data-cart-count]');
const cartStatus = document.querySelector('[data-cart-status]');
const cartKey = 'vesta-preview-cart';
const marketKey = 'vesta-preview-market';
const languageKey = 'vesta-preview-language';
const homepageUrl = new URL(window.location.href);
const localFile = homepageUrl.protocol === 'file:';
const route = homepageUrl.pathname.split('/').at(-1);
const localPreview = ['127.0.0.1', 'localhost', '[::1]'].includes(homepageUrl.hostname)
  && /^\/(?:index\.html|ko-ca|ko-kr|en-kr)?$/.test(homepageUrl.pathname);
const market = !localPreview ? (homepageUrl.searchParams.get('market') === 'KR' ? 'KR' : 'CA')
  : (route === 'en-kr' || route === 'ko-kr' ? 'KR' : 'CA');
const korean = !localPreview ? homepageUrl.searchParams.get('language') === 'KO' : route === 'ko-kr' || route === 'ko-ca';
const language = korean ? 'KO' : homepageUrl.searchParams.get('language') === 'FR' ? 'FR' : 'EN';
const concernFilters = {
  immune: { name: 'Immune & Respiratory', products: ['immuno-pro', 'gum-care'] },
  women: { name: "Women's Health", products: ['luna-balance'] },
  heart: { name: 'Heart & Metabolic', products: ['policosanol'] },
  sleep: { name: 'Mind · Stress · Sleep', products: [] },
};

let concern = 'all';
let focusedProduct = null;
let openPanel = null;
let panelOpenedByHover = false;
let hoverTimer = 0;
let activeMenuConcern = 'aging';
let headerHeight = 0;
let heroHeight = 0;
let stickyStart = 0;
let scrollFrame = 0;
let returnFocus = null;
let filterAnimations = [];
let cart = readCart();
let removedCartLine = null;

document.documentElement.lang = korean ? `ko-${market}` : `en-${market}`;

function switchHomepage(country, locale, openCart = false) {
  const destination = new URL(homepageUrl);
  destination.search = '';
  destination.hash = '';
  if (!localPreview) {
    destination.searchParams.set('market', country);
    destination.searchParams.set('language', locale);
  } else {
    destination.pathname = locale === 'KO' ? `/ko-${country.toLowerCase()}` : country === 'KR' ? '/en-kr' : '/';
    if (locale === 'FR') destination.searchParams.set('language', 'FR');
  }
  if (openCart) destination.searchParams.set('cart', 'open');
  if (country !== market || locale !== language) window.location.assign(destination);
}

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The preview also works for the current page when browser storage is disabled.
  }
}

function readCart() {
  try {
    const stored = JSON.parse(readStorage(cartKey) ?? '{}');
    return new Map(
      Object.entries(stored).filter(([id, quantity]) => (
        productNames.has(id) && Number.isSafeInteger(quantity) && quantity > 0
      )),
    );
  } catch {
    return new Map();
  }
}

function productName(card) {
  return card.querySelector('h3').textContent;
}

function captureFilterLayout() {
  return {
    section: bestSellers.getBoundingClientRect(),
    grid: productGrid.getBoundingClientRect(),
    filter: productGrid.dataset.filter,
    groups: productGrid.dataset.groups,
    seeAll: concernCard.hidden ? null : concernCard.cloneNode(true),
    entries: new Map([...filterCards, shopAllButton].filter(element => !element.hidden).map(element => [element, {
      bounds: element.getBoundingClientRect(),
      opacity: getComputedStyle(element).opacity,
    }])),
  };
}

function cancelFilterMotion() {
  for (const animation of filterAnimations) animation.cancel();
  filterAnimations = [];
  bestSellers.classList.remove('is-filtering');
}

function filterTransform(from, to) {
  return `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})`;
}

function animateFilterChange(previous) {
  const animations = [];
  const grid = productGrid.getBoundingClientRect();
  const exitLayer = document.createElement('div');
  exitLayer.className = 'product-grid filter-exit-layer';
  exitLayer.dataset.filter = previous.filter;
  exitLayer.dataset.groups = previous.groups;
  exitLayer.inert = true;
  exitLayer.setAttribute('aria-hidden', 'true');
  Object.assign(exitLayer.style, {
    left: `${previous.grid.left - previous.section.left}px`,
    top: `${previous.grid.top - previous.section.top}px`,
    width: `${previous.grid.width}px`,
    height: `${Math.max(previous.grid.height, grid.height)}px`,
  });

  const sectionHeight = bestSellers.getBoundingClientRect().height;
  if (Math.abs(sectionHeight - previous.section.height) > 1) {
    animations.push(bestSellers.animate([
      { blockSize: `${previous.section.height}px`, overflow: 'clip' },
      { blockSize: `${sectionHeight}px`, overflow: 'clip' },
    ], filterTiming));
  }

  for (const element of [...filterCards, shopAllButton]) {
    const before = previous.entries.get(element);
    const after = element.hidden ? null : element.getBoundingClientRect();
    if (before && (!after || element === concernCard)) {
      const copy = element === concernCard ? previous.seeAll : element.cloneNode(true);
      copy.hidden = false;
      copy.removeAttribute('id');
      Object.assign(copy.style, {
        position: 'absolute',
        left: `${before.bounds.left - previous.grid.left}px`,
        top: `${before.bounds.top - previous.grid.top}px`,
        width: `${before.bounds.width}px`,
        height: `${before.bounds.height}px`,
      });
      exitLayer.append(copy);
      animations.push(copy.animate([
        { opacity: before.opacity, transform: 'none', transformOrigin: 'top left' },
        { opacity: 0, transform: after ? filterTransform(before.bounds, after) : 'none', transformOrigin: 'top left' },
      ], filterTiming));
    }

    if (!after) continue;
    const transform = before ? filterTransform(after, before.bounds) : 'none';
    animations.push(element.animate([
      { opacity: before?.opacity ?? 0, transform, transformOrigin: 'top left' },
      { opacity: 1, transform: 'none', transformOrigin: 'top left' },
    ], filterTiming));
  }

  if (exitLayer.childElementCount) bestSellers.append(exitLayer);
  filterAnimations = animations;
  Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    exitLayer.remove();
    if (filterAnimations === animations) {
      filterAnimations = [];
      bestSellers.classList.remove('is-filtering');
    }
  });
}

function concernImage(value, useThreeGroups) {
  const suffix = value === 'immune' && useThreeGroups ? '-compact' : '';
  return `assets/images/concern-${value}${suffix}.webp`;
}

function showConcern(value, { product = null, animate = false } = {}) {
  const filter = concernFilters[value];
  const useThreeGroups = filters[0].parentElement.dataset.groups === '3';
  const changing = concern !== value || focusedProduct !== product;
  if (animate && !changing) return;
  const previous = animate && !reducedMotion.matches ? captureFilterLayout() : null;
  cancelFilterMotion();
  if (previous) bestSellers.classList.add('is-filtering');
  concern = value;
  focusedProduct = product;
  productGrid.dataset.filter = filter && !product ? value : 'all';
  productGrid.dataset.groups = useThreeGroups ? '3' : '4';
  let filtered = filter?.products ?? [];
  if (value === 'immune' && useThreeGroups) filtered = [...filtered, 'policosanol'];
  if (filter && !product) {
    for (const id of filtered) productGrid.append(productById.get(id));
    productGrid.append(concernCard);
    const filterName = korean ? koreanCopy.concerns[value] : filter.name;
    concernCard.querySelector('[data-concern-title]').textContent = korean ? `${filterName} 전체 보기` : `See all in ${filterName}`;
    concernCard.dataset.preview = filterName;
    concernCardImage.src = concernImage(value, useThreeGroups);
  } else {
    for (const card of productCards) productGrid.append(card);
    productGrid.prepend(productById.get('luna-balance'));
    productGrid.append(concernCard);
  }
  concernCard.hidden = !filter || Boolean(product);
  let visible = 0;
  for (const card of productCards) {
    const id = card.dataset.product;
    const onCover = tablet.matches || (korean && market === 'KR') ? id !== 'magnesium' : id !== 'luna-balance';
    const matches = product ? product === id
      : concern === 'all' ? onCover
      : filter ? filtered.includes(id)
      : card.dataset.category === concern;
    card.hidden = !matches;
    if (matches) visible += 1;
  }
  for (const button of filters) {
    button.hidden = useThreeGroups && button.dataset.concern === 'heart';
    button.setAttribute('aria-pressed', String(button.dataset.concern === concern));
  }
  productGrid.scrollLeft = 0;
  document.querySelector('[data-filter-status]').textContent = korean ? `제품 ${visible}개 표시` : `${visible} ${visible === 1 ? 'product' : 'products'} shown.`;
  if (previous) animateFilterChange(previous);
}

function showDrawerScreen(name, animate = false) {
  for (const screen of drawerScreens) screen.hidden = screen.dataset.menuScreen !== name;
  drawer.scrollTop = 0;
  if (!animate) return;
  const active = drawerScreens.find(screen => !screen.hidden);
  active.querySelector('[data-drawer-screen]')?.focus({ preventScroll: true });
  if (!reducedMotion.matches) {
    active.getAnimations().forEach(animation => animation.cancel());
    const offset = name === 'concerns' ? '6px' : '-6px';
    active.animate([{ transform: `translateX(${offset})`, opacity: .85 }, { transform: 'none', opacity: 1 }], {
      duration: 180,
      easing: motionEase,
    });
  }
}

function updateHeader() {
  const isSticky = stickyHeader.matches && scrollY >= stickyStart;
  const panelNeedsSolidBar = openPanel && openPanel.dataset.panel !== 'region';
  header.classList.toggle('is-tracking', stickyHeader.matches && scrollY > 0);
  header.classList.toggle('is-sticky', isSticky);
  header.classList.toggle('is-solid', isSticky || Boolean(panelNeedsSolidBar) || (!stickyHeader.matches && scrollY > 24));

  const coveredHeight = isSticky && !openPanel && !reducedMotion.matches
    ? Math.max(0, Math.min(headerHeight, heroHeight - scrollY))
    : 0;
  header.classList.toggle('is-occluded', coveredHeight > 0);
  header.style.setProperty('--header-clip', `${coveredHeight}px`);
}

function measureHeader() {
  headerHeight = header.querySelector('.header-bar').offsetHeight;
  heroHeight = hero.offsetHeight;
  // The sticky variants start at y=809 on XL and y=558 on the 834 px frame.
  stickyStart = heroHeight - (desktopNav.matches ? 91 : 72);
  updateHeader();
}

function scheduleHeaderUpdate() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    updateHeader();
  });
}

function panelElement(trigger) {
  return document.getElementById(trigger.getAttribute('aria-controls'));
}

function animateHeaderLayer(layer, opening, keyframes, duration, easing) {
  const running = layer.getAnimations();
  const from = running.length && !reducedMotion.matches
    ? Object.fromEntries(Object.keys(keyframes[0]).map(property => [property, getComputedStyle(layer)[property]]))
    : null;
  for (const animation of running) animation.cancel();
  layer.inert = !opening;
  if (opening) layer.hidden = false;
  if (reducedMotion.matches) {
    layer.hidden = !opening;
    return;
  }
  const [start, end] = opening ? keyframes : [...keyframes].reverse();
  const animation = layer.animate([from ?? start, end], {
    duration, easing, fill: 'both',
  });
  animation.onfinish = () => {
    if (!opening) layer.hidden = true;
    animation.cancel();
  };
}

function animateMenuPanel(trigger, opening) {
  const panel = panelElement(trigger);
  panel.classList.toggle('is-active', opening);
  animateHeaderLayer(panel, opening, [
    { opacity: 0, transform: 'translateY(-6px)' },
    { opacity: 1, transform: 'none' },
  ], opening ? 220 : 140, motionEase);
}

function changePanel(trigger, fromHover = false) {
  clearTimeout(hoverTimer);
  if (openPanel === trigger) return;
  const previous = openPanel;
  openPanel = trigger;
  panelOpenedByHover = fromHover;

  if (previous) {
    previous.setAttribute('aria-expanded', 'false');
    animateMenuPanel(previous, false);
  }

  if (trigger) {
    const panel = panelElement(trigger);
    const type = trigger.dataset.panel;
    trigger.setAttribute('aria-expanded', 'true');
    if (type === 'shop') renderShopMenu('aging');
    if (type === 'region') panel.querySelector('[data-market-form]').elements.market.value = market;
    animateMenuPanel(trigger, true);
  }

  if (Boolean(previous) !== Boolean(trigger)) {
    const opening = Boolean(trigger);
    animateHeaderLayer(headerScrim, opening, [{ opacity: 0 }, { opacity: 1 }], opening ? 220 : 140, motionEase);
  }
  updateHeader();
}

function closePanel() {
  changePanel(null);
}

function togglePanel(button) {
  if (openPanel === button && panelOpenedByHover) {
    panelOpenedByHover = false;
    return;
  }
  changePanel(openPanel === button ? null : button);
}

function menuControl(text, className, destination, preview) {
  const control = document.createElement(destination ? 'a' : 'button');
  control.className = className;
  control.textContent = text;
  if (destination) {
    control.href = destination.href;
    control.dataset.showConcern = destination.concern;
  } else {
    control.type = 'button';
    control.dataset.preview = preview;
  }
  return control;
}

function menuImage(file, size) {
  const image = document.createElement('img');
  image.src = 'assets/images/' + file;
  image.alt = '';
  image.width = size;
  image.height = size;
  image.loading = 'lazy';
  return image;
}

function menuPrice() {
  const label = document.createElement('small');
  label.className = 'header-price';
  label.textContent = korean ? (market === 'KR' ? koreanCopy.price : '[가격] CAD') : market === 'KR' ? '[price] KRW' : '[price] CAD';
  return label;
}

function menuProduct(id, featured = false) {
  const name = productNames.get(id);
  const homeCard = productById.get(id);
  const destination = homeCard ? { href: '#' + id, concern: homeCard.dataset.category } : null;
  const control = menuControl(name, featured ? 'header-featured-name' : 'header-product-link', destination, name);
  if (featured) return control;

  const copy = document.createElement('span');
  const title = document.createElement('span');
  title.textContent = name;
  copy.append(title, menuPrice());
  control.replaceChildren(menuImage(`header-pack-${id}.png`, 64), copy);
  return control;
}

function renderShopMenu(key) {
  const data = headerConcerns[key];
  activeMenuConcern = key;
  for (const button of menuConcerns) {
    button.setAttribute('aria-pressed', String(button.dataset.menuConcern === key));
  }

  const heading = document.createElement('div');
  const title = document.createElement('h2');
  const browse = key === 'aging' ? null : { href: '#best-sellers', concern: key };
  heading.className = 'header-product-heading';
  const name = korean ? koreanCopy.concerns[key] : data.name;
  title.textContent = name;
  const browseLabel = korean ? `${data.browse.split(' ').at(-1)}개 제품 모두 보기` : data.browse;
  heading.append(title, menuControl(browseLabel, 'text-link', browse, name));

  const columns = document.createElement('div');
  columns.className = 'header-product-columns';
  for (const products of data.columns) {
    const column = document.createElement('ul');
    column.className = 'header-product-column';
    for (const id of products) {
      const item = document.createElement('li');
      item.append(menuProduct(id));
      column.append(item);
    }
    columns.append(column);
  }
  menuProducts.replaceChildren(heading, columns);

  const feature = document.createElement('article');
  const media = document.createElement('div');
  const summary = document.createElement('div');
  const copy = document.createElement('div');
  const quickAdd = document.createElement('button');
  feature.className = 'header-featured-item';
  media.className = 'header-featured-media';
  summary.className = 'header-featured-copy';
  quickAdd.className = 'header-quick-add';
  quickAdd.type = 'button';
  quickAdd.dataset.add = data.featured;
  const featuredName = productNames.get(data.featured);
  quickAdd.setAttribute('aria-label', korean ? `${featuredName} 장바구니에 담기` : `Add ${featuredName} to cart`);
  quickAdd.append(menuImage('header-plus.svg', 16));
  copy.append(menuProduct(data.featured, true), menuPrice());
  summary.append(copy, quickAdd);
  media.append(menuImage(`header-featured-${data.featured}.png`, 172));
  feature.append(media, summary);
  menuFeatured.replaceChildren(feature);
}

function openDialog(id, trigger) {
  const previous = document.querySelector('dialog[open]');
  if (!previous) returnFocus = trigger?.closest('.header-panel') ? openPanel : trigger;
  closePanel();
  const dialog = document.getElementById(id);
  if (dialog.open) return;
  const overCart = previous === cartDrawer && (id === 'market-dialog' || id === 'preview-dialog');
  if (!overCart) previous?.close();
  if (id === 'search-dialog') renderSearch();
  if (id === 'market-dialog') dialog.querySelector('[data-market-form]').elements.market.value = market;
  if (id === 'menu-dialog') {
    const form = drawer.querySelector('[data-market-form]');
    form.elements.market.value = market;
    form.elements.language.value = language;
    delete form.dataset.languageChosen;
    showDrawerScreen('home');
  }
  if (dialog === cartDrawer) {
    checkoutStatus.hidden = true;
    discountStatus.hidden = true;
  }
  dialog.showModal();
  if ((dialog === drawer || dialog === cartDrawer) && !reducedMotion.matches) {
    dialog.animate([{ transform: 'translateX(12px)', opacity: .88 }, { transform: 'none', opacity: 1 }], {
      duration: 220,
      easing: motionEase,
    });
  }
  if (id === 'search-dialog') search.focus();
}

function renderSearch() {
  const query = search.value.trim().toLocaleLowerCase(document.documentElement.lang);
  const matches = productCards.filter(card => {
    const category = card.querySelector('.category').textContent;
    return `${productName(card)} ${category}`.toLocaleLowerCase(document.documentElement.lang).includes(query);
  });
  const list = document.querySelector('[data-search-results]');
  list.replaceChildren(...matches.map(card => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + card.id;
    link.dataset.showConcern = card.dataset.category;
    link.textContent = productName(card);
    item.append(link);
    return item;
  }));
  document.querySelector('[data-search-status]').textContent = korean
    ? `검색 결과 ${matches.length}개`
    : matches.length ? `${matches.length} products found.` : 'No products found.';
}

function renderCart() {
  const count = [...cart.values()].reduce((total, quantity) => total + quantity, 0);
  cartCount.textContent = count;
  cartCount.hidden = count === 0;
  const cartLabel = count ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'Cart';
  cartCount.closest('button').setAttribute('aria-label', korean ? `장바구니${count ? `, ${count}개` : ''}` : cartLabel);
  cartDrawer.querySelector('[data-cart-empty]').hidden = count > 0;
  cartDrawer.querySelector('[data-cart-summary]').hidden = count === 0;
  const undo = cartDrawer.querySelector('[data-cart-undo]');
  undo.hidden = !removedCartLine;
  if (removedCartLine) {
    const name = productNames.get(removedCartLine.id);
    undo.querySelector('[data-cart-undo-message]').textContent = korean ? `${name} 상품을 삭제했습니다.` : `${name} was removed.`;
  }
  cartList.hidden = count === 0;
  cartList.replaceChildren(...[...cart].map(([id, quantity]) => cartLine(id, quantity)));
}

function cartLine(id, quantity) {
  const item = cartLineTemplate.content.firstElementChild.cloneNode(true);
  const name = productNames.get(id);
  const card = productById.get(id);
  const variant = card?.querySelector('.product-format').textContent;
  const thumbnail = item.querySelector('.cart-line-thumb img');
  const image = id === 'policosanol' || id === 'immuno-pro' ? `cart-pack-${id}.png`
    : card ? card.querySelector('.product-visual img').getAttribute('src').split('/').at(-1) : `header-pack-${id}.png`;
  thumbnail.src = `assets/images/${image}`;
  item.querySelector('.cart-line-name').textContent = name;
  item.querySelector('.cart-line-detail').textContent = [variant, korean ? '[개당 가격]' : '[unit price]'].filter(Boolean).join(' · ');
  item.querySelector('.cart-line-total').textContent = korean ? '[상품 합계]' : '[line total]';
  item.querySelector('.cart-quantity span').textContent = quantity;
  const [decrease, increase] = item.querySelectorAll('[data-change]');
  decrease.dataset.quantity = id;
  increase.dataset.quantity = id;
  decrease.setAttribute('aria-label', korean ? `${name} 수량 줄이기` : `Decrease ${name} quantity`);
  increase.setAttribute('aria-label', korean ? `${name} 수량 늘리기` : `Increase ${name} quantity`);
  const remove = item.querySelector('[data-remove-cart]');
  remove.dataset.removeCart = id;
  remove.textContent = korean ? '삭제' : 'Remove';
  remove.setAttribute('aria-label', korean ? `${name} 삭제` : `Remove ${name}`);
  return item;
}

function initializeCart() {
  const korea = market === 'KR';
  cartDrawer.dataset.market = market;
  cartDrawer.querySelector('[data-cart-marketplaces]').hidden = !korea;
  cartDrawer.querySelector('[data-cart-destination]').textContent = korean
    ? `배송지 ${korea ? '대한민국' : '캐나다'}` : `Shipping to ${korea ? 'South Korea' : 'Canada'}.`;
  cartDrawer.querySelector('[data-cart-subtotal]').textContent = `${korean ? '[소계]' : '[subtotal]'} ${korea ? 'KRW' : 'CAD'}`;
  cartDrawer.querySelector('[data-cart-tax]').textContent = korea
    ? korean
      ? '캐나다에서 발송합니다. 한국 통관 시 개인통관고유부호가 필요할 수 있습니다. 배송은 보통 1~2주가 소요됩니다.'
      : 'Ships from Canada. Korea customs may ask for your personal customs clearance code. Delivery usually takes 1 to 2 weeks.'
    : korean ? '배송비와 세금은 결제 시 계산됩니다.' : 'Shipping and taxes are calculated at checkout.';
  renderCart();
}

function changeQuantity(id, change, trigger = null) {
  const previous = cart.get(id) ?? 0;
  const quantity = previous + change;
  if (quantity > 0) cart.set(id, quantity);
  else if (previous) {
    removedCartLine = { id, quantity: previous };
    cart.delete(id);
  }
  writeStorage(cartKey, JSON.stringify(Object.fromEntries(cart)));
  renderCart();
  const name = productNames.get(id);
  cartStatus.textContent = quantity > 0 ? (korean ? `${name} 장바구니 수량 ${quantity}개` : `${name} quantity in cart: ${quantity}.`) : '';

  if (trigger?.dataset.quantity) {
    const selector = `[data-quantity="${id}"][data-change="${change}"]`;
    const nextFocus = cartList.querySelector(selector) ?? cartDrawer.querySelector('[data-undo-cart]');
    nextFocus.focus({ preventScroll: true });
  }
}

function setOriginal(review, show) {
  review.querySelector('.review-translation').hidden = show;
  review.querySelector('.review-original').hidden = !show;
  review.querySelector('.translation-label').hidden = show;
  const button = review.querySelector('[data-original]');
  button.textContent = korean ? (show ? '번역 보기' : '원문 보기') : show ? 'Show translation' : 'Show original';
  button.setAttribute('aria-pressed', String(show));
}

function renderMarket() {
  const korea = market === 'KR';
  for (const label of document.querySelectorAll('[data-market-label]')) {
    label.textContent = korean ? `${korea ? '대한민국' : '캐나다'} · 한국어` : `${korea ? 'South Korea' : 'Canada'} · ${language}`;
  }
  for (const button of document.querySelectorAll('.market-link')) {
    const label = korea ? (korean ? 'Shop on Coupang' : 'Shop on Coupang or Naver') : 'Shop on Amazon';
    button.querySelector('[data-marketplace]').textContent = label;
    button.dataset.preview = label;
    if (korean && korea) {
      const naver = button.cloneNode(true);
      naver.querySelector('[data-marketplace]').textContent = 'Shop on Naver';
      naver.dataset.preview = 'Shop on Naver';
      const links = document.createElement('div');
      links.className = 'market-links';
      button.replaceWith(links);
      links.append(button, naver);
    }
  }
  const section = reviewGrid.closest('.testimonials');
  const source = section.querySelector('[data-reviews-label]');
  if (korean) {
    source.textContent = korea ? 'From Coupang and Naver · translated' : '쿠팡 · 네이버 후기';
    source.lang = korea ? 'en' : 'ko';
  } else {
    source.textContent = korea ? 'From Coupang and Naver' : 'From Coupang and Naver · translated';
    section.querySelector('[data-reviews-country]').hidden = !korea;
    section.querySelector('[data-reviews-title]').textContent = korea ? 'Korea say' : 'say';
  }
  section.dataset.market = market;
  if (!korean) {
    section.querySelector('.review-note').textContent = korea
      ? 'Reviews are shown as written on Coupang and Naver, with our translation underneath.'
      : 'Reviews from Coupang and Naver, translated from Korean by vesta. Tap “Show original” to read them as written.';
  }
  for (const review of reviews) {
    setOriginal(review, false);
    review.querySelector('.review-original').hidden = !korea;
    review.querySelector('.review-controls').hidden = korea;
  }
}

function updateReviewDots() {
  const viewportLeft = reviewGrid.getBoundingClientRect().left;
  const active = reviews.reduce((closest, review) => {
    const gap = Math.abs(review.getBoundingClientRect().left - viewportLeft);
    const closestGap = Math.abs(closest.getBoundingClientRect().left - viewportLeft);
    return gap < closestGap ? review : closest;
  });
  for (const dot of reviewDots) {
    dot.setAttribute('aria-current', String(dot.dataset.review === active.id));
  }
}

function activateProof(id) {
  for (const button of proofControls) {
    button.setAttribute('aria-pressed', String('proof-' + button.dataset.proof === id));
  }
  for (const note of proofDetails) note.classList.toggle('is-active', note.id === id);
}

document.addEventListener('click', event => {
  const control = event.target.closest('button, a[href]');
  if (!header.contains(event.target)) closePanel();
  if (!control) return;
  const {
    add, close, concern: filter, dialog, drawerScreen, menuConcern, original, panel,
    preview, proof, quantity, removeCart, review, showConcern: destination, undoCart,
  } = control.dataset;

  if (panel) togglePanel(control);
  if (menuConcern && menuConcern !== activeMenuConcern) renderShopMenu(menuConcern);
  if (dialog) openDialog(dialog, control);
  if (close !== undefined) control.closest('dialog').close();
  if (preview) {
    document.querySelector('#preview-title').textContent = korean ? (control.textContent.trim() || preview) : preview;
    openDialog('preview-dialog', control);
  }
  if (drawerScreen) showDrawerScreen(drawerScreen, true);
  if (filter) showConcern(filter, { animate: true });
  if (destination) {
    const id = control.hash?.slice(1);
    showConcern(destination, { product: productById.has(id) ? id : null });
    control.closest('dialog')?.close();
    closePanel();
  }
  if (add) {
    changeQuantity(add, 1);
    openDialog('cart-dialog', control);
  }
  if (quantity) changeQuantity(quantity, Number(control.dataset.change), control);
  if (removeCart) {
    changeQuantity(removeCart, -(cart.get(removeCart) ?? 0));
    cartDrawer.querySelector('[data-undo-cart]').focus({ preventScroll: true });
  }
  if (undoCart !== undefined && removedCartLine) {
    const { id, quantity: previousQuantity } = removedCartLine;
    removedCartLine = null;
    changeQuantity(id, previousQuantity);
    cartList.querySelector(`[data-remove-cart="${id}"]`)?.focus({ preventScroll: true });
  }
  if (original !== undefined) setOriginal(control.closest('.review'), control.getAttribute('aria-pressed') !== 'true');
  if (proof) {
    const target = document.getElementById('proof-' + proof);
    activateProof(target.id);
    proofNotes.scrollTo({
      left: target.offsetLeft - proofDetails[0].offsetLeft,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }
  if (review) {
    const target = document.getElementById(review);
    reviewGrid.scrollTo({
      left: target.offsetLeft - reviews[0].offsetLeft,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }
  if (control.matches('#about-panel a[href]')) closePanel();
  if (!destination && control.matches('#menu-dialog a[href]')) drawer.close();
});

for (const sidePanel of [drawer, cartDrawer]) {
  sidePanel.addEventListener('click', event => {
    if (event.target !== sidePanel) return;
    const bounds = sidePanel.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right) sidePanel.close();
  });
}

cartDiscount.addEventListener('submit', event => {
  event.preventDefault();
  const code = cartDiscount.querySelector('input').value.trim();
  discountStatus.textContent = korean
    ? (code ? '로컬 미리보기에서는 할인 코드를 적용할 수 없습니다.' : '할인 코드를 입력해 주세요.')
    : (code ? 'Discount codes are unavailable in this local preview.' : 'Enter a discount code.');
  discountStatus.hidden = false;
});

cartDiscount.addEventListener('input', () => { discountStatus.hidden = true; });
cartDrawer.querySelector('[data-cart-checkout]').addEventListener('click', () => {
  checkoutStatus.textContent = korean ? '로컬 미리보기에서는 결제할 수 없습니다.' : 'Checkout is unavailable in this local preview.';
  checkoutStatus.hidden = false;
});

header.addEventListener('pointerover', event => {
  if (!desktopNav.matches || event.pointerType !== 'mouse') return;
  const trigger = event.target.closest('[data-panel], [data-menu-concern]');
  if (!trigger || trigger.contains(event.relatedTarget)) return;
  if (trigger.dataset.menuConcern && activeMenuConcern !== trigger.dataset.menuConcern) {
    renderShopMenu(trigger.dataset.menuConcern);
    return;
  }
  if (!trigger.dataset.panel || openPanel === trigger) return;
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => changePanel(trigger, true), trigger.dataset.panel === 'region' ? 0 : 150);
});

header.addEventListener('pointerout', event => {
  const trigger = event.target.closest('[data-panel]');
  if (trigger && !trigger.contains(event.relatedTarget)) clearTimeout(hoverTimer);
});

header.addEventListener('keydown', event => {
  const trigger = event.target.closest('[data-panel]');
  if (!trigger || event.key !== 'ArrowDown') return;
  event.preventDefault();
  changePanel(trigger);
  panelElement(trigger).querySelector('button, input, a[href]')?.focus();
});

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('close', () => {
    if (document.querySelector('dialog[open]')) return;
    returnFocus?.focus({ preventScroll: true });
    returnFocus = null;
  });
}

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !openPanel) return;
  const trigger = openPanel;
  closePanel();
  trigger.focus({ preventScroll: true });
});

for (const form of marketForms) {
  form.addEventListener('change', event => {
    const languageOptions = form.elements.language;
    if (!languageOptions) return;
    if (event.target.name === 'language') form.dataset.languageChosen = 'true';
    if (event.target.name === 'market' && !form.dataset.languageChosen && language === (market === 'KR' ? 'KO' : 'EN')) {
      languageOptions.value = form.elements.market.value === 'KR' ? 'KO' : 'EN';
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const country = form.elements.market.value;
    const locale = form.elements.language?.value ?? (country === market ? language : country === 'KR' ? 'KO' : 'EN');
    writeStorage(marketKey, country);
    writeStorage(languageKey, locale);
    const dialog = form.closest('dialog');
    switchHomepage(country, locale, dialog?.id === 'market-dialog' && cartDrawer.open);
    if (dialog) dialog.close();
    else {
      const trigger = openPanel;
      closePanel();
      trigger?.focus({ preventScroll: true });
    }
  });
}

for (const form of document.querySelectorAll('[data-newsletter]')) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    form.querySelector('.form-status').hidden = false;
  });
}

search.addEventListener('input', renderSearch);
reviewGrid.addEventListener('scroll', updateReviewDots, { passive: true });
proofNotes.addEventListener('scroll', () => {
  const step = proofDetails[1].offsetLeft - proofDetails[0].offsetLeft;
  const current = proofDetails[Math.round(proofNotes.scrollLeft / step)];
  if (current) activateProof(current.id);
}, { passive: true });
const concernImageObserver = new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  for (const value of Object.keys(concernFilters)) {
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = concernImage(value, filters[0].parentElement.dataset.groups === '3');
  }
}, { rootMargin: '350px' });
concernImageObserver.observe(filters[0].parentElement);
tablet.addEventListener('change', () => showConcern(concern, { product: focusedProduct }));
desktopNav.addEventListener('change', () => {
  closePanel();
  measureHeader();
});
stickyHeader.addEventListener('change', measureHeader);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) cancelFilterMotion();
  scheduleHeaderUpdate();
});
window.addEventListener('scroll', scheduleHeaderUpdate, { passive: true });
const headerSizes = new ResizeObserver(measureHeader);
headerSizes.observe(hero);
headerSizes.observe(header.querySelector('.header-bar'));
window.addEventListener('storage', event => {
  if (event.key === cartKey) {
    cart = readCart();
    renderCart();
  }
});

if (korean) applyKoreanHomepage(market);
showConcern('all');
initializeCart();
renderMarket();
measureHeader();
if (homepageUrl.searchParams.get('cart') === 'open') {
  const url = new URL(homepageUrl);
  url.searchParams.delete('cart');
  if (!localFile) history.replaceState(null, '', url);
  openDialog('cart-dialog', cartCount.closest('button'));
}
