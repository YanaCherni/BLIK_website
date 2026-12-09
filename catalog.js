document.addEventListener('DOMContentLoaded', () => {
  const openBtn = document.querySelector('.btn-filter');
  const catalogGrid = document.querySelector('.catalog-grid');
  const searchInput = document.querySelector('.search-input');

  if (!openBtn || !catalogGrid) return;

  // 1. Встраиваем стили модального окна и фиксируем размер карточек через auto-fill
  const modalStyles = `
    .catalog-grid {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    }

    .filter-overlay {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background-color: rgba(0, 0, 0, 0.45);
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.25s ease, visibility 0.25s ease;
    }

    .filter-overlay.is-open {
      opacity: 1;
      visibility: visible;
    }

    .filter-drawer {
      position: fixed;
      top: 0;
      left: 0;
      width: min(100%, 460px);
      height: 100vh;
      height: 100dvh;
      background-color: #FFFFFF;
      color: #000000;
      display: grid;
      grid-template-rows: auto 1fr auto;
      transform: translateX(-100%);
      transition: transform 0.3s ease;
    }

    .filter-overlay.is-open .filter-drawer {
      transform: translateX(0);
    }

    /* Шапка: ФИЛЬТРЫ и НАЗАД */
    .filter-drawer-header {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      padding: 28px clamp(20px, 6vw, 36px) 24px;
      border-bottom: 1px solid #E5E5E5;
    }

    .filter-drawer-title,
    .filter-back-btn {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      font-weight: 400;
      font-size: 13px;
      line-height: 100%;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      color: #000000;
    }

    .filter-back-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px 0;
      transition: opacity 0.2s ease;
    }

    .filter-back-btn:hover {
      opacity: 0.5;
    }

    /* Список разделов фильтра */
    .filter-drawer-body {
      overflow-y: auto;
      padding: 14px 0 24px;
    }

    .filter-accordion {
      padding: 10px clamp(20px, 6vw, 36px);
      border-top: 1px solid transparent;
      border-bottom: 1px solid transparent;
    }

    /* Раскрытый раздел выделяется верхней и нижней линиями, как на макете */
    .filter-accordion.is-open {
      padding-top: 18px;
      padding-bottom: 22px;
      margin-block: 6px;
      border-top-color: #E5E5E5;
      border-bottom-color: #E5E5E5;
    }

    .filter-accordion:first-child.is-open {
      margin-top: -14px;
      border-top-color: transparent;
    }

    .filter-accordion-header {
      width: 100%;
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      padding: 4px 0;
      background: none;
      border: none;
      font-family: 'Manrope', sans-serif;
      font-weight: 700;
      font-size: 22px;
      line-height: 120%;
      color: #000000;
      text-align: left;
      cursor: pointer;
    }

    .filter-chevron {
      transition: transform 0.2s ease;
    }

    .filter-accordion.is-open .filter-chevron {
      transform: rotate(180deg);
    }

    .filter-options-list {
      display: none;
      list-style: none;
      margin: 0;
      padding: 10px 0 0;
      gap: 8px;
    }

    .filter-accordion.is-open .filter-options-list {
      display: grid;
    }

    .filter-option {
      width: 100%;
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      padding: 3px 0 3px 16px;
      background: none;
      border: none;
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      font-weight: 400;
      font-size: 14px;
      line-height: 120%;
      color: #000000;
      cursor: pointer;
      text-align: left;
    }

    .filter-option:hover {
      opacity: 0.65;
    }

    .filter-heart {
      fill: none;
      stroke: #000000;
      stroke-width: 1.2;
      transition: fill 0.15s ease;
    }

    .filter-option.is-selected .filter-heart {
      fill: #000000;
    }

    /* Нижняя кнопка ПРИМЕНИТЬ */
    .filter-drawer-footer {
      padding: 16px clamp(20px, 6vw, 36px) 36px;
    }

    .filter-apply-btn {
      width: 100%;
      height: 54px;
      background-color: #000000;
      border: none;
      color: #FFFFFF;
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      font-weight: 400;
      font-size: 13px;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      cursor: pointer;
      transition: opacity 0.2s ease;
    }

    .filter-apply-btn:hover {
      opacity: 0.85;
    }

    .catalog-empty-message {
      grid-column: 1 / -1;
      text-align: center;
      font-family: 'Manrope', sans-serif;
      font-size: 20px;
      color: #000000;
      padding: 40px 0;
    }
  `;

  const styleElement = document.createElement('style');
  styleElement.textContent = modalStyles;
  document.head.appendChild(styleElement);

  // 2. Характеристики 8 товаров каталога под пункты макета
  const productSpecs = {
    'Крас-м': { category: 'Кольца', size: 'M', color: 'Светлый', material: 'Серебро', discount: false },
    'K-324': { category: 'Кольца', size: 'L', color: 'Светлый', material: 'Серебро', discount: true },
    'Сокол': { category: 'Колье', size: 'S', color: 'Светлый', material: 'Серебро', discount: true },
    'Широн': { category: 'Кольца', size: 'XS', color: 'Темный', material: 'Другое', discount: true },
    'Розалиа': { category: 'Кольца', size: 'M', color: 'Цветной', material: 'Золото', discount: false },
    'Колье 02': { category: 'Колье', size: 'L', color: 'Светлый', material: 'Серебро', discount: false },
    '№235': { category: 'Браслеты', size: 'XL', color: 'Светлый', material: 'Серебро', discount: false },
    'Петли': { category: 'Серьги', size: 'S', color: 'Светлый', material: 'Серебро', discount: true }
  };

  const originalCards = Array.from(catalogGrid.querySelectorAll('.card')).map((card) => {
    const title = card.querySelector('.card-title')?.textContent.trim() || '';
    const priceText = card.querySelector('.card-price')?.textContent || '0';
    const price = Number(priceText.replace(/\D/g, ''));
    const specs = productSpecs[title] || {};

    return { element: card, title, price, ...specs };
  });

  // 3. Создаём левое модальное окно во всю высоту экрана
  const heartIcon = `
    <svg class="filter-heart" width="14" height="14" viewBox="0 0 16 15" aria-hidden="true">
      <path d="M8 13.7L6.85 12.65C2.75 8.95 0.05 6.5 0.05 3.5C0.05 1.05 1.95 -0.85 4.4 -0.85C5.78 -0.85 7.1 -0.21 8 0.8C8.9 -0.21 10.22 -0.85 11.6 -0.85C14.05 -0.85 15.95 1.05 15.95 3.5C15.95 6.5 13.25 8.95 9.15 12.66L8 13.7Z" transform="translate(0 1.2)"/>
    </svg>`;

  const chevronIcon = `
    <svg class="filter-chevron" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2.5 5L7 9.5L11.5 5" stroke="currentColor" stroke-width="1.3" stroke-linecap="square"/>
    </svg>`;

  function createOptions(group, items) {
    return items.map((item) => {
      const value = typeof item === 'string' ? item : item.value;
      const label = typeof item === 'string' ? item : item.label;

      return `
        <li>
          <button type="button" class="filter-option" data-group="${group}" data-value="${value}" aria-pressed="false">
            <span>${label}</span>
            ${heartIcon}
          </button>
        </li>`;
    }).join('');
  }

  const modalHTML = `
    <section class="filter-overlay" id="filter-overlay" aria-hidden="true">
      <aside class="filter-drawer" role="dialog" aria-modal="true" aria-labelledby="filter-modal-title">
        <header class="filter-drawer-header">
          <h2 class="filter-drawer-title" id="filter-modal-title">ФИЛЬТРЫ</h2>
          <button type="button" class="filter-back-btn" id="close-filters-btn">НАЗАД</button>
        </header>

        <section class="filter-drawer-body">
          <section class="filter-accordion">
            <button type="button" class="filter-accordion-header" aria-expanded="false">
              <span>- Сортировка</span>
              ${chevronIcon}
            </button>
            <ul class="filter-options-list">
              ${createOptions('sort', [
                { value: 'recommended', label: 'Рекомендации' },
                { value: 'price-asc', label: 'Дешевле' },
                { value: 'price-desc', label: 'Дороже' },
                { value: 'discount', label: 'Скидки!!!' }
              ])}
            </ul>
          </section>

          <section class="filter-accordion">
            <button type="button" class="filter-accordion-header" aria-expanded="false">
              <span>- Категории</span>
              ${chevronIcon}
            </button>
            <ul class="filter-options-list">
              ${createOptions('category', ['Кольца', 'Колье', 'Браслеты', 'Серьги'])}
            </ul>
          </section>

          <section class="filter-accordion">
            <button type="button" class="filter-accordion-header" aria-expanded="false">
              <span>- Размер</span>
              ${chevronIcon}
            </button>
            <ul class="filter-options-list">
              ${createOptions('size', ['XS', 'S', 'M', 'L', 'XL'])}
            </ul>
          </section>

          <section class="filter-accordion">
            <button type="button" class="filter-accordion-header" aria-expanded="false">
              <span>- Цвет</span>
              ${chevronIcon}
            </button>
            <ul class="filter-options-list">
              ${createOptions('color', ['Светлый', 'Темный', 'Цветной'])}
            </ul>
          </section>

          <section class="filter-accordion">
            <button type="button" class="filter-accordion-header" aria-expanded="false">
              <span>- Материал</span>
              ${chevronIcon}
            </button>
            <ul class="filter-options-list">
              ${createOptions('material', ['Серебро', 'Золото', 'Другое'])}
            </ul>
          </section>
        </section>

        <footer class="filter-drawer-footer">
          <button type="button" class="filter-apply-btn" id="apply-filters-btn">ПРИМЕНИТЬ</button>
        </footer>
      </aside>
    </section>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);

  // 4. Логика открытия, аккордеона и фильтрации
  const overlay = document.getElementById('filter-overlay');
  const closeBtn = document.getElementById('close-filters-btn');
  const applyBtn = document.getElementById('apply-filters-btn');
  const accordions = Array.from(overlay.querySelectorAll('.filter-accordion'));

  const state = {
    sort: 'recommended',
    category: new Set(),
    size: new Set(),
    color: new Set(),
    material: new Set()
  };

  function openModal() {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('is-open')) closeModal();
  });

  // Раскрывается один выбранный раздел, остальные сворачиваются
  accordions.forEach((section) => {
    const header = section.querySelector('.filter-accordion-header');
    header.addEventListener('click', () => {
      const willOpen = !section.classList.contains('is-open');

      accordions.forEach((item) => {
        item.classList.remove('is-open');
        item.querySelector('.filter-accordion-header').setAttribute('aria-expanded', 'false');
      });

      if (willOpen) {
        section.classList.add('is-open');
        header.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Выбор и снятие отметки сердечком
  const optionButtons = overlay.querySelectorAll('.filter-option');
  optionButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const { group, value } = btn.dataset;

      if (group === 'sort') {
        const wasSelected = btn.classList.contains('is-selected');
        overlay.querySelectorAll('.filter-option[data-group="sort"]').forEach((item) => {
          item.classList.remove('is-selected');
          item.setAttribute('aria-pressed', 'false');
        });

        if (wasSelected) {
          state.sort = 'recommended';
        } else {
          btn.classList.add('is-selected');
          btn.setAttribute('aria-pressed', 'true');
          state.sort = value;
        }
      } else {
        const isSelected = btn.classList.toggle('is-selected');
        btn.setAttribute('aria-pressed', String(isSelected));
        if (isSelected) state[group].add(value);
        else state[group].delete(value);
      }
    });
  });

  // Применение фильтров, сортировки и поиска
  function renderCatalog() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let items = [...originalCards];

    if (state.sort === 'price-asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (state.sort === 'price-desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (state.sort === 'discount') {
      items = items.filter((item) => item.discount);
    }

    const filtered = items.filter((item) => {
      const matchCategory = state.category.size === 0 || state.category.has(item.category);
      const matchSize = state.size.size === 0 || state.size.has(item.size);
      const matchColor = state.color.size === 0 || state.color.has(item.color);
      const matchMaterial = state.material.size === 0 || state.material.has(item.material);
      const matchSearch = !query || item.title.toLowerCase().includes(query);

      return matchCategory && matchSize && matchColor && matchMaterial && matchSearch;
    });

    catalogGrid.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'catalog-empty-message';
      empty.textContent = 'По выбранным параметрам товары не найдены.';
      catalogGrid.appendChild(empty);
    } else {
      filtered.forEach((item) => catalogGrid.appendChild(item.element));
    }
  }

  applyBtn.addEventListener('click', () => {
    renderCatalog();
    closeModal();
  });

  if (searchInput) {
    searchInput.addEventListener('input', renderCatalog);
  }
});