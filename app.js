(() => {
  'use strict';

  const CONFIG = window.UNIVIA || {};
  const ALL_PROPERTIES = Array.isArray(window.IMOVEIS) ? window.IMOVEIS : [];
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const FILTER_IDS = ['q', 'bairro', 'tipo', 'max', 'quartos', 'ordenar'];
  const dialog = $('#propertyDialog');
  const dialogContent = $('#dialogContent');
  const toast = $('#toast');
  let activePhotos = [];
  let activePhotoIndex = 0;
  let toastTimeout;

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const normalize = value => String(value ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR').trim();

  const safePath = value => {
    const path = String(value ?? '').trim();
    if (!path || /^(javascript|data|vbscript|file):/i.test(path) || path.startsWith('//')) return '';
    if (/^https:\/\//i.test(path)) return path;
    return path.replace(/^\.\//, '');
  };

  const isValidCoordinate = (lat, lng) => {
    const a = Number(lat), b = Number(lng);
    return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180;
  };

  const whatsappNumber = () => String(CONFIG.whatsapp ?? '').replace(/\D/g, '');
  const whatsappURL = message => {
    const number = whatsappNumber();
    if (number.length < 10 || number.length > 15) return '';
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  };

  const showToast = message => {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove('show'), 3400);
  };

  const formatPrice = property => {
    const amount = Number(property.preco);
    if (!Number.isFinite(amount) || amount <= 0) return 'Consulte';
    const currency = String(property.moeda || CONFIG.moedaPadrao || 'USD').toUpperCase();
    try {
      if (currency === 'PYG') return `₲ ${new Intl.NumberFormat('es-PY', { maximumFractionDigits: 0 }).format(amount)}`;
      return `US$ ${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(amount)}`;
    } catch {
      return currency === 'PYG' ? `₲ ${amount}` : `US$ ${amount}`;
    }
  };

  const priceReferenceMarkup = property => {
    const note = String(property.precoReferencia || '').trim();
    return note ? `<p class="property-price-reference">${escapeHTML(note)}</p>` : '';
  };

  const statusInfo = status => {
    const value = normalize(status || 'disponivel');
    if (value === 'alugado') return { label: 'Alugado', css: 'alugado' };
    if (value === 'reservado') return { label: 'Reservado', css: 'reservado' };
    return { label: 'Disponível', css: 'disponivel' };
  };

  const placeholderMarkup = () => `
    <div class="property-placeholder">
      <img src="assets/univia-simbolo.png" alt="" loading="lazy">
      <span>UNIVIA IMOBILIÁRIA</span>
    </div>`;

  const getPhotos = property => Array.isArray(property.fotos)
    ? property.fotos.map(safePath).filter(Boolean)
    : [];

  const getPropertyMessage = property =>
    `Olá! Vi o imóvel ${property.id ? `(${property.id}) ` : ''}"${property.titulo}" no site da UNIVIA e gostaria de mais informações. Ele ainda está disponível?`;

  const factLabel = (value, singular, plural) => `${value} ${Number(value) === 1 ? singular : plural}`;

  const propertyCard = property => {
    const photos = getPhotos(property);
    const status = statusInfo(property.status);
    const photoMarkup = photos.length
      ? `<img class="cover-photo" src="${escapeHTML(photos[0])}" alt="Foto de ${escapeHTML(property.titulo)}" loading="lazy">`
      : placeholderMarkup();
    const bedrooms = Number(property.quartos) === 0 ? 'Studio' : factLabel(property.quartos ?? '—', 'quarto', 'quartos');
    const facts = [
      `<span><b class="fact-icon" aria-hidden="true">⌂</b>${escapeHTML(bedrooms)}</span>`,
      `<span><b class="fact-icon" aria-hidden="true">♧</b>${escapeHTML(factLabel(property.banheiros ?? '—', 'banheiro', 'banheiros'))}</span>`,
      property.area ? `<span><b class="fact-icon" aria-hidden="true">▱</b>${escapeHTML(property.area)} m²</span>` : '',
      property.mobiliado ? '<span><b class="fact-icon" aria-hidden="true">✓</b>Mobiliado</span>' : ''
    ].filter(Boolean).join('');
    const message = getPropertyMessage(property);
    const period = property.periodo || 'mês';
    const isUnavailable = status.css !== 'disponivel';
    return `
      <article class="property-card">
        <div class="property-media">
          ${photoMarkup}
          <div class="photo-badges">
            <span class="badge">${escapeHTML(property.tipo || 'Imóvel')}</span>
            <span class="badge badge-status ${status.css}">${status.label}</span>
            ${property.demonstracao ? '<span class="badge badge-demo">Exemplo fictício</span>' : ''}
          </div>
          ${property.destaque ? '<span class="photo-count">✦ Em destaque</span>' : (photos.length ? `<span class="photo-count">▧ ${photos.length} ${photos.length === 1 ? 'foto' : 'fotos'}</span>` : '')}
          <button class="photo-open" type="button" data-open-detail="${escapeHTML(property.id)}" aria-label="Ver detalhes de ${escapeHTML(property.titulo)}">↗</button>
        </div>
        <div class="property-body">
          <p class="property-location"><span class="location-pin" aria-hidden="true">⌖</span>${escapeHTML(property.bairro || 'Ciudad del Este')}, ${escapeHTML(CONFIG.cidade || 'Ciudad del Este')}</p>
          <h3 class="property-title">${escapeHTML(property.titulo || 'Imóvel UNIVIA')}</h3>
          <div class="property-price-row"><strong class="property-price">${formatPrice(property)}</strong><span class="property-period">/ ${escapeHTML(period)}</span></div>
          ${priceReferenceMarkup(property)}
          <div class="property-facts">${facts}</div>
          <p class="property-description">${escapeHTML(property.descricao || 'Entre em contato para saber mais sobre este imóvel.')}</p>
          <div class="property-actions">
            <button class="button button-card" type="button" data-open-detail="${escapeHTML(property.id)}">Ver detalhes</button>
            ${isUnavailable
              ? '<button class="button button-card" type="button" disabled aria-disabled="true">Indisponível</button>'
              : `<a class="button button-card button-card-primary" href="#contato" data-whatsapp-message="${escapeHTML(message)}">Tenho interesse <span aria-hidden="true">↗</span></a>`}
          </div>
        </div>
      </article>`;
  };

  const publishedProperties = () => ALL_PROPERTIES.filter(property =>
    property && property.publicado === true && property.id && property.titulo
  );

  const renderEmpty = (hasPublished, hasFilters) => {
    if (!hasPublished) {
      return `<div class="empty-state">
        <div class="empty-state-icon" aria-hidden="true">⌂</div>
        <h3>Estamos preparando nossos imóveis.</h3>
        <p>Em breve você encontrará aqui opções para estudantes em Ciudad del Este. Enquanto isso, fale com a UNIVIA e conte o que está procurando.</p>
        <a class="button button-primary" href="#" data-whatsapp-message="Olá! Vim pelo site da UNIVIA e gostaria de ajuda para encontrar um imóvel em Ciudad del Este.">Falar com a UNIVIA <span aria-hidden="true">→</span></a>
      </div>`;
    }
    return `<div class="empty-state">
      <div class="empty-state-icon" aria-hidden="true">⌕</div>
      <h3>Nenhum imóvel encontrado.</h3>
      <p>${hasFilters ? 'Não encontramos imóveis com esses filtros. Experimente alterar os critérios ou limpar a busca.' : 'Ainda não há imóveis para mostrar.'}</p>
      <button class="button button-primary" type="button" id="emptyClear">Limpar filtros <span aria-hidden="true">↺</span></button>
    </div>`;
  };

  const applyFilters = () => {
    const values = Object.fromEntries(FILTER_IDS.map(id => [id, $('#' + id)?.value ?? '']));
    const search = normalize(values.q);
    const includeUnavailable = $('#incluirIndisponiveis').checked;
    let results = publishedProperties().filter(property => {
      const searchable = normalize([
        property.titulo, property.descricao, property.bairro, property.tipo,
        ...(Array.isArray(property.diferenciais) ? property.diferenciais : [])
      ].join(' '));
      if (search && !searchable.includes(search)) return false;
      if (values.bairro && normalize(property.bairro) !== normalize(values.bairro)) return false;
      if (values.tipo && normalize(property.tipo) !== normalize(values.tipo)) return false;
      if (values.max) {
        const [filterCurrency, filterAmount] = values.max.split(':');
        const propertyCurrency = String(property.moeda || CONFIG.moedaPadrao || 'USD').toUpperCase();
        if (propertyCurrency !== filterCurrency || Number(property.preco) > Number(filterAmount)) return false;
      }
      if (values.quartos !== '') {
        const bedrooms = Number(property.quartos);
        if (values.quartos === '0' && bedrooms !== 0) return false;
        if (values.quartos !== '0' && bedrooms < Number(values.quartos)) return false;
      }
      if (!includeUnavailable && normalize(property.status || 'disponivel') !== 'disponivel') return false;
      return true;
    });

    if (values.ordenar === 'menor-preco') results.sort((a, b) => Number(a.preco || 0) - Number(b.preco || 0));
    else if (values.ordenar === 'maior-preco') results.sort((a, b) => Number(b.preco || 0) - Number(a.preco || 0));
    else if (values.ordenar === 'recentes') results.sort((a, b) => String(b.atualizadoEm || '').localeCompare(String(a.atualizadoEm || '')));
    else results.sort((a, b) => Number(Boolean(b.destaque)) - Number(Boolean(a.destaque)));
    return results;
  };

  const fillSelect = (id, field) => {
    const select = $('#' + id);
    const values = [...new Set(publishedProperties().map(property => property[field]).filter(Boolean))]
      .sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'));
    values.forEach(value => {
      const option = document.createElement('option');
      option.value = String(value);
      option.textContent = String(value);
      select.append(option);
    });
  };

  const fillPriceFilter = () => {
    const select = $('#max');
    if (!select) return;
    select.innerHTML = '<option value="">Sem limite</option>';
    const currencies = [...new Set(publishedProperties().map(property =>
      String(property.moeda || CONFIG.moedaPadrao || 'USD').toUpperCase()
    ))];
    const presets = {
      USD: [200, 300, 400, 500, 600, 800, 1000, 1500, 2000],
      PYG: [500000, 750000, 1000000, 1250000, 1500000, 1750000, 2000000, 2500000, 3000000, 4000000, 5000000]
    };
    const symbols = { USD: 'US$', PYG: '₲' };
    currencies.forEach(currency => {
      const properties = publishedProperties().filter(property =>
        String(property.moeda || CONFIG.moedaPadrao || 'USD').toUpperCase() === currency
      );
      const highest = Math.max(...properties.map(property => Number(property.preco) || 0));
      const values = (presets[currency] || []).filter(value => value < highest || value === highest);
      if (!values.length && highest > 0) values.push(highest);
      if (highest > 0 && !values.some(value => value >= highest)) {
        const step = currency === 'PYG' ? 500000 : 100;
        values.push(Math.ceil(highest / step) * step);
      }
      if (!values.length) return;
      const group = document.createElement('optgroup');
      group.label = currency === 'PYG' ? 'Preços em guaranis' : currency === 'USD' ? 'Preços em dólares' : `Preços em ${currency}`;
      values.forEach(value => {
        const option = document.createElement('option');
        option.value = `${currency}:${value}`;
        const formatted = currency === 'PYG'
          ? new Intl.NumberFormat('es-PY', { maximumFractionDigits: 0 }).format(value)
          : new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(value);
        option.textContent = `Até ${symbols[currency] || currency + ' '}${formatted}`;
        group.append(option);
      });
      select.append(group);
    });
  };

  const render = () => {
    const allPublished = publishedProperties();
    const visible = applyFilters();
    $('#lista').innerHTML = visible.length
      ? visible.map(propertyCard).join('')
      : renderEmpty(allPublished.length > 0, FILTER_IDS.some(id => $('#' + id)?.value) || $('#incluirIndisponiveis').checked);

    const count = visible.length;
    $('#total').textContent = `${count} ${count === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`;
    if (allPublished.length === 0) $('#total').textContent = 'Novos imóveis em breve';
    else if (count === 0) $('#total').textContent = 'Nenhum resultado para esta busca';
  };

  const youtubeId = url => {
    const match = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/i);
    return match ? match[1] : '';
  };

  const videoMarkup = property => {
    const video = String(property.video || '').trim();
    if (!video) return '';
    const youtube = youtubeId(video);
    if (youtube) return `<div class="dialog-media"><iframe src="https://www.youtube-nocookie.com/embed/${youtube}" title="Vídeo do imóvel" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
    const safeVideo = safePath(video);
    if (/\.(mp4|webm|ogg)(?:$|\?)/i.test(safeVideo)) return `<div class="dialog-media"><video src="${escapeHTML(safeVideo)}" controls preload="metadata" playsinline></video></div>`;
    return '';
  };

  const mapMarkup = property => {
    const suppliedUrl = String(property.mapa || '').trim();
    if (/^https:\/\/maps\.app\.goo\.gl\/[A-Za-z0-9_-]+(?:\?.*)?$/i.test(suppliedUrl)) {
      return `<a class="button button-card" href="${escapeHTML(suppliedUrl)}" target="_blank" rel="noopener noreferrer">Ver localização no mapa ↗</a>`;
    }
    if (!isValidCoordinate(property.lat, property.lng)) return '';
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${property.lat},${property.lng}`)}`;
    return `<a class="button button-card" href="${url}" target="_blank" rel="noopener noreferrer">Ver localização no mapa ↗</a>`;
  };

  const dialogPhotoMarkup = property => {
    const photos = getPhotos(property);
    activePhotos = photos;
    activePhotoIndex = 0;
    const image = photos.length
      ? `<img id="dialogMainImage" src="${escapeHTML(photos[0])}" alt="${escapeHTML(property.titulo)}" loading="eager">`
      : placeholderMarkup();
    const controls = photos.length > 1
      ? `<button type="button" class="gallery-control prev" data-gallery="prev" aria-label="Foto anterior">‹</button><button type="button" class="gallery-control next" data-gallery="next" aria-label="Próxima foto">›</button><span class="gallery-indicator" id="galleryIndicator">1 / ${photos.length}</span>`
      : '';
    const thumbs = photos.length > 1
      ? `<div class="dialog-thumbs">${photos.map((photo, index) => `<button type="button" class="dialog-thumb ${index === 0 ? 'active' : ''}" data-gallery-index="${index}" aria-label="Ver foto ${index + 1}" aria-current="${index === 0 ? 'true' : 'false'}"><img src="${escapeHTML(photo)}" alt="" loading="lazy"></button>`).join('')}</div>`
      : '';
    return `<div class="dialog-media-column"><div class="dialog-gallery">${image}${controls}</div>${thumbs}</div>`;
  };

  const openProperty = (id, updateAddress = true) => {
    const property = publishedProperties().find(item => String(item.id) === String(id));
    if (!property) return;
    const status = statusInfo(property.status);
    const message = getPropertyMessage(property);
    const facts = [
      ['Quartos', Number(property.quartos) === 0 ? 'Studio' : (property.quartos ?? '—')],
      ['Banheiros', property.banheiros ?? '—'],
      ['Área', property.area ? `${property.area} m²` : 'Não informada'],
      ['Mobília', property.mobiliado === true ? 'Mobiliado' : property.mobiliado === false ? 'Não mobiliado' : 'Não informado']
    ];
    const features = Array.isArray(property.diferenciais)
      ? property.diferenciais.filter(Boolean).map(feature => `<span>${escapeHTML(feature)}</span>`).join('')
      : '';
    const unavailable = status.css !== 'disponivel';

    dialogContent.innerHTML = `
      <div class="dialog-layout">
        ${dialogPhotoMarkup(property)}
        <div class="dialog-info">
          <div class="dialog-badges"><span class="badge badge-status ${status.css}">${status.label}</span>${property.demonstracao ? '<span class="badge badge-demo">Anúncio demonstrativo</span>' : ''}</div>
          <h2 id="dialogTitle">${escapeHTML(property.titulo)}</h2>
          <p class="property-location"><span class="location-pin" aria-hidden="true">⌖</span>${escapeHTML(property.bairro || 'Ciudad del Este')}, ${escapeHTML(CONFIG.cidade || 'Ciudad del Este')}</p>
          <div class="dialog-price">${formatPrice(property)} <small>/ ${escapeHTML(property.periodo || 'mês')}</small></div>
          ${priceReferenceMarkup(property)}
          <p class="dialog-description">${escapeHTML(property.descricao || 'Entre em contato para saber mais sobre este imóvel.')}</p>
          <div class="dialog-facts">${facts.map(([label, value]) => `<div class="dialog-fact"><strong>${escapeHTML(value)}</strong>${label}</div>`).join('')}</div>
          ${features ? `<div class="dialog-features">${features}</div>` : ''}
          <div class="dialog-buttons">
            ${unavailable ? '' : `<a class="button button-primary" href="#contato" data-whatsapp-message="${escapeHTML(message)}">Tenho interesse ↗</a>`}
            ${mapMarkup(property)}
            <button class="button button-card" type="button" data-share="${escapeHTML(property.id)}">Compartilhar ↗</button>
          </div>
        </div>
      </div>
      ${videoMarkup(property)}`;

    if (!dialog.open) {
      dialog.showModal();
      document.body.classList.add('dialog-open');
    }
    if (updateAddress) {
      const url = new URL(window.location.href);
      url.searchParams.set('imovel', property.id);
      window.history.replaceState({ univiaDialog: property.id }, '', url);
    }
  };

  const closeDialog = (updateAddress = true) => {
    if (dialog.open) dialog.close();
    document.body.classList.remove('dialog-open');
    if (updateAddress) {
      const url = new URL(window.location.href);
      url.searchParams.delete('imovel');
      window.history.replaceState({}, '', url);
    }
  };

  const selectGalleryPhoto = index => {
    if (!activePhotos.length) return;
    activePhotoIndex = (index + activePhotos.length) % activePhotos.length;
    const image = $('#dialogMainImage');
    if (image) image.src = activePhotos[activePhotoIndex];
    const indicator = $('#galleryIndicator');
    if (indicator) indicator.textContent = `${activePhotoIndex + 1} / ${activePhotos.length}`;
    $$('.dialog-thumb').forEach((thumb, i) => {
      thumb.classList.toggle('active', i === activePhotoIndex);
      thumb.setAttribute('aria-current', String(i === activePhotoIndex));
    });
  };

  const shareProperty = async id => {
    const property = publishedProperties().find(item => String(item.id) === String(id));
    if (!property) return;
    const url = new URL(window.location.href);
    url.searchParams.set('imovel', property.id);
    const shareData = {
      title: `${property.titulo} | UNIVIA Imobiliária`,
      text: `Veja este imóvel da UNIVIA em ${property.bairro || 'Ciudad del Este'}, Paraguai.`,
      url: url.toString()
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.url);
        showToast('Link do imóvel copiado!');
      } else {
        showToast('Copie o endereço do navegador para compartilhar este imóvel.');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') showToast('Não foi possível compartilhar agora.');
    }
  };

  const handleWhatsApp = event => {
    const link = event.target.closest('[data-whatsapp-message]');
    if (!link) return;
    event.preventDefault();
    const message = link.getAttribute('data-whatsapp-message') || 'Olá! Gostaria de falar com a UNIVIA.';
    const url = whatsappURL(message);
    if (!url) {
      showToast('Configure o número de WhatsApp em dados/imoveis.js antes de publicar o site.');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Mobile navigation
  const menuButton = $('.menu-toggle');
  const mobileNav = $('#mobileNav');
  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Abrir menu' : 'Fechar menu');
    mobileNav.hidden = expanded;
  });
  $$('#mobileNav a').forEach(link => link.addEventListener('click', () => {
    mobileNav.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menu');
  }));

  // Filters
  fillSelect('bairro', 'bairro');
  fillSelect('tipo', 'tipo');
  fillPriceFilter();
  FILTER_IDS.forEach(id => $('#' + id).addEventListener('input', render));
  $('#incluirIndisponiveis').addEventListener('change', render);
  const clearFilters = () => {
    FILTER_IDS.forEach(id => { $('#' + id).value = id === 'ordenar' ? 'destaque' : ''; });
    $('#incluirIndisponiveis').checked = false;
    render();
  };
  $('#clearFilters').addEventListener('click', clearFilters);
  $('#lista').addEventListener('click', event => {
    if (event.target.closest('#emptyClear')) clearFilters();
  });

  // Cards, WhatsApp, gallery and sharing
  document.addEventListener('click', event => {
    handleWhatsApp(event);
    const detailButton = event.target.closest('[data-open-detail]');
    if (detailButton) openProperty(detailButton.getAttribute('data-open-detail'));

    const galleryButton = event.target.closest('[data-gallery]');
    if (galleryButton && activePhotos.length > 1) {
      const direction = galleryButton.getAttribute('data-gallery') === 'next' ? 1 : -1;
      selectGalleryPhoto(activePhotoIndex + direction);
    }
    const galleryThumb = event.target.closest('[data-gallery-index]');
    if (galleryThumb) selectGalleryPhoto(Number(galleryThumb.getAttribute('data-gallery-index')));

    const shareButton = event.target.closest('[data-share]');
    if (shareButton) shareProperty(shareButton.getAttribute('data-share'));
  });

  $('#closeDialog').addEventListener('click', () => closeDialog());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeDialog();
  });
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
  document.addEventListener('keydown', event => {
    if (!dialog.open) return;
    if (event.key === 'Escape') closeDialog();
    if (event.key === 'ArrowRight' && activePhotos.length > 1) selectGalleryPhoto(activePhotoIndex + 1);
    if (event.key === 'ArrowLeft' && activePhotos.length > 1) selectGalleryPhoto(activePhotoIndex - 1);
  });

  // A shared URL can open an individual property directly.
  window.addEventListener('popstate', () => {
    const propertyId = new URL(window.location.href).searchParams.get('imovel');
    if (propertyId) openProperty(propertyId, false);
    else if (dialog.open) closeDialog(false);
  });

  // Graceful photo fallback when a path is missing.
  document.addEventListener('error', event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    if (image.classList.contains('cover-photo')) image.parentElement.innerHTML = placeholderMarkup();
    if (image.id === 'dialogMainImage') image.parentElement.innerHTML = placeholderMarkup();
  }, true);

  // Subtle entrance effects; content remains visible when observers are unavailable.
  const revealItems = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  $('#year').textContent = String(new Date().getFullYear());
  render();

  const initialProperty = new URL(window.location.href).searchParams.get('imovel');
  if (initialProperty) openProperty(initialProperty, false);
})();
