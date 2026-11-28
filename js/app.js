(() => {
  const U = window.UNIVIA || {}, L = window.IMOVEIS || [];
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const usd = n => 'US$ ' + Number(n).toLocaleString('pt-BR');
  const wa = t => `https://wa.me/${U.whatsapp}?text=${encodeURIComponent(t)}`;

  const video = v => {
    if (!v) return '';
    const y = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return `<div class="video">${y
      ? `<iframe src="https://www.youtube.com/embed/${y[1]}" loading="lazy" allowfullscreen title="Vídeo do imóvel"></iframe>`
      : `<video src="${esc(v)}" controls preload="none" playsinline></video>`}</div>`;
  };

  const gallery = i => !i.fotos?.length
    ? '<div class="gal ph">Fotos em breve</div>'
    : `<div class="gal"><div class="track">${i.fotos.map((f, n) =>
        `<img src="${esc(f)}" alt="${esc(i.titulo)}, foto ${n + 1}" loading="lazy" data-zoom>`).join('')}</div>
        ${i.fotos.length > 1 ? '<button class="nav prev" aria-label="Foto anterior">‹</button><button class="nav next" aria-label="Próxima foto">›</button>' : ''}</div>`;

  const card = i => {
    const off = i.status === 'alugado';
    const msg = `Olá! Vi o imóvel "${i.titulo}" (${i.bairro}) no site da Univia e tenho interesse.`;
    return `<article class="card${off ? ' off' : ''}">
      ${gallery(i)}
      <div class="info">
        <span class="tag">${off ? 'Alugado' : esc(i.tipo)}</span>
        <h2>${esc(i.titulo)}</h2>
        <p class="loc">${esc(i.bairro)}, Ciudad del Este</p>
        <p class="price">${usd(i.preco)}<small> por mês</small></p>
        <ul class="facts"><li>${i.quartos} quarto(s)</li><li>${i.banheiros} banheiro(s)</li><li>${i.area} m²</li>${i.mobiliado ? '<li>Mobiliado</li>' : ''}</ul>
        <p>${esc(i.descricao)}</p>
        <div class="chips">${(i.diferenciais || []).map(d => `<span>${esc(d)}</span>`).join('')}</div>
        ${off ? '' : `<a class="btn" target="_blank" rel="noopener" href="${wa(msg)}">Tenho interesse</a>`}
      </div>
      <div class="extra">
        ${video(i.video)}
        <div class="mapbox"><iframe loading="lazy" title="Localização: ${esc(i.titulo)}" referrerpolicy="no-referrer-when-downgrade"
          src="https://maps.google.com/maps?q=${i.lat},${i.lng}&z=16&output=embed"></iframe>
          <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${i.lat},${i.lng}">Abrir no Google Maps</a></div>
      </div>
    </article>`;
  };

  const ids = ['q', 'bairro', 'tipo', 'max'];
  const render = () => {
    const v = Object.fromEntries(ids.map(k => [k, $('#' + k).value.trim().toLowerCase()]));
    const r = L.filter(i =>
      (!v.q || `${i.titulo} ${i.descricao} ${i.bairro}`.toLowerCase().includes(v.q)) &&
      (!v.bairro || i.bairro.toLowerCase() === v.bairro) &&
      (!v.tipo || i.tipo.toLowerCase() === v.tipo) &&
      (!v.max || i.preco <= +v.max)
    ).sort((a, b) => (a.status === 'alugado') - (b.status === 'alugado'));
    $('#lista').innerHTML = r.map(card).join('') || '<p class="empty">Nenhum imóvel com esses filtros. Aumente o valor ou limpe a busca.</p>';
    $('#total').textContent = `${r.length} imóvel(is) encontrado(s)`;
  };

  const fill = (id, key) => [...new Set(L.map(i => i[key]))].sort()
    .forEach(x => $('#' + id).insertAdjacentHTML('beforeend', `<option value="${esc(x)}">${esc(x)}</option>`));
  fill('bairro', 'bairro'); fill('tipo', 'tipo');
  ids.forEach(k => $('#' + k).addEventListener('input', render));

  document.addEventListener('click', e => {
    const b = e.target.closest('.nav');
    if (b) { const t = b.parentElement.querySelector('.track'); t.scrollBy({ left: (b.classList.contains('next') ? 1 : -1) * t.clientWidth, behavior: 'smooth' }); }
    if (e.target.matches('[data-zoom]')) { $('#lb img').src = e.target.src; $('#lb').showModal(); }
    else if (e.target.closest('#lb')) $('#lb').close();
  });

  $('#zap').href = wa('Olá! Vim pelo site da Univia Imobiliária e gostaria de ajuda para encontrar um imóvel.');
  render();
})();
