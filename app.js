/**
 * differentparfums - Lógica de Renderizado Dinámico
 * Vanilla JS, sin frameworks.
 * FIX FINAL: Comportamiento de Cierre (Click vs ESC) unificado.
 */

const ICONS = {
  head: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
  base: '<svg viewBox="0 0 24 24"><path d="M12 22c4-4 8-7 8-12a8 8 0 10-16 0c0 5 4 8 8 12z"/><path d="M12 22V12M8 14l4-2 4 2"/></svg>'
};

const PYRAMID_LABELS = {
  head: 'Notas de Salida',
  heart: 'Notas de Corazón',
  base: 'Notas de Fondo'
};

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const response = await fetch('data/products.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const products = await response.json();

    renderGrid(products);
    renderModals(products);
    initModalBehavior();
  } catch (error) {
    console.error('Error cargando catálogo:', error);
    const grid = document.querySelector('.products-grid');
    if (grid) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--color-text-muted)">Error al cargar productos.</p>';
    }
  }
});

function renderGrid(products) {
  const grid = document.querySelector('.products-grid');
  if (!grid) return;

  grid.innerHTML = products.map(p => `
    <article class="product-card" id="product-${p.id}">
      <div class="product-image" role="img" aria-label="Fragancia ${p.name}">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        <img src="${p.image}" alt="${p.imageAlt}" class="product-image__img" width="800" height="800" loading="lazy" decoding="async">
      </div>
      <h3 class="product-name">${p.name}</h3>
      <p class="product-desc">${p.description}</p>
      <div class="product-price">$ ${p.price} <span>/ ${p.unit}</span></div>
      <div class="product-actions">
        <a href="https://wa.me/573177437383?text=${encodeURIComponent(p.whatsappMessage)}" 
           class="btn btn--small btn--whatsapp" target="_blank" rel="noopener noreferrer"
           aria-label="Consultar ${p.name} por WhatsApp">
          <i class="bi bi-whatsapp" aria-hidden="true"></i> <!--Consultar-->
        </a>
        
        <!-- Botón Pirámide -->
        <button type="button" 
                class="btn btn--small btn--outline open-modal-btn" 
                data-target="${p.id}"
                aria-label="Ver pirámide olfativa de ${p.name}">
          Pirámide
        </button>
      </div>
    </article>
  `).join('');
}

function renderModals(products) {
  const container = document.createElement('div');
  container.id = 'modals-container';
  container.style.display = 'contents';

  container.innerHTML = products.map(p => {
    const pyramidHTML = ['head', 'heart', 'base'].map(layer => `
      <div class="pyramid__layer">
        <span class="pyramid__label">${ICONS[layer]} ${PYRAMID_LABELS[layer]}</span>
        <ul class="pyramid__notes">${p.pyramid[layer].map(n => `<li class="pyramid__note">${n}</li>`).join('')}</ul>
      </div>
    `).join('');

    return `
      <div class="modal" id="${p.id}" role="dialog" aria-modal="true" aria-labelledby="modal-title-${p.id}">
        <!-- Overlay transparente para cerrar al hacer clic fuera -->
        <div class="modal__overlay"></div>
        <div class="modal__content">
          <!-- Botón X -->
          <button type="button" class="modal__close" aria-label="Cerrar">×</button>
          <h3 id="modal-title-${p.id}" class="modal__title">${p.name}</h3>
          <span class="modal__subtitle">Pirámide Olfativa</span>
          <div class="pyramid">${pyramidHTML}</div>
          <!--<p style="font-size:0.8125rem;color:var(--color-text-muted);margin-top:var(--space-sm)">
            <em>Edición numerada • Maceración: ${p.maceration} • ${p.units} unidades disponibles</em>
          </p>-->
        </div>
      </div>
    `;
  }).join('');

  document.body.appendChild(container);
}

function initModalBehavior() {
  // Función auxiliar para cerrar modal limpiamente
  const closeModal = (modal, triggerBtn) => {
    modal.classList.remove('is-active');
    document.body.classList.remove('modal-open');
    
    // La CLAVE: Si devolvemos el foco, usamos { preventScroll: true }
    // Esto evita que el navegador haga scroll para mostrar el botón
    if (triggerBtn) {
      triggerBtn.focus({ preventScroll: true });
    }
  };

  // 1. ABRIR MODAL
  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest('.open-modal-btn');
    if (openBtn) {
      const targetId = openBtn.dataset.target;
      const modal = document.getElementById(targetId);
      
      if (modal) {
        modal.classList.add('is-active');
        document.body.classList.add('modal-open');
      }
      return;
    }

    // 2. CERRAR MODAL (Clic en X o Clic fuera/Overlay)
    const closeElement = e.target.closest('.modal__close, .modal__overlay');
    if (closeElement) {
      // Prevenir comportamiento nativo (scroll o focus)
      e.preventDefault(); 
      e.stopPropagation();

      const modal = closeElement.closest('.modal');
      if (modal) {
        const triggerId = modal.id;
        // Buscamos el botón que abrió este modal para devolverle el foco
        const originBtn = document.querySelector(`button[data-target="${triggerId}"]`);
        closeModal(modal, originBtn);
      }
      return;
    }
  });

  // 3. CERRAR CON ESC (Misma lógica que Clic)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openModal = document.querySelector('.modal.is-active');
      if (openModal) {
        const triggerId = openModal.id;
        const originBtn = document.querySelector(`button[data-target="${triggerId}"]`);
        closeModal(openModal, originBtn);
      }
    }
  });
}