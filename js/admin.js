(() => {
  'use strict';

  // A senha informada pelo proprietário é validada por SHA-256.
  // Em hospedagem estática, esta validação é apenas um bloqueio visual:
  // não substitui autenticação no servidor.
  const ADMIN_PASSWORD_HASH = '03175fcae0cfc39c54d41d0fa9ccdc34dcf868c394abd3ea470d89fb0b10fa12';
  const STORAGE_KEY = 'univia-admin-draft-v1';
  const NEW_IMAGES_KEY = 'univia-admin-new-image-paths-v1';
  const DB_NAME = 'univia-admin-media-v1';
  const DB_STORE = 'images';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const slugify = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 65);

  const loginGate = $('#loginGate');
  const adminApp = $('#adminApp');
  const loginForm = $('#loginForm');
  const loginError = $('#loginError');
  const propertyForm = $('#propertyForm');
  const fileInput = $('#photos');
  const photoPreview = $('#photoPreview');
  const toast = $('#adminToast');
  let properties = [];
  let editingId = '';
  let previewUrls = [];
  let listPreviewUrls = [];
  let databasePromise;
  let toastTimer;

  const clone = value => JSON.parse(JSON.stringify(value ?? []));
  const today = () => new Date().toISOString().slice(0, 10);
  const notify = message => {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  };

  async function sha256(text) {
    if (!window.crypto?.subtle) throw new Error('A validação da senha exige HTTPS. Abra o painel pelo endereço do GitHub Pages.');
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function openDatabase() {
    if (databasePromise) return databasePromise;
    databasePromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('Este navegador não oferece armazenamento local de fotos. Atualize o navegador ou use outro.'));
        return;
      }
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE, { keyPath: 'path' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Não foi possível abrir o armazenamento de fotos.'));
    });
    return databasePromise;
  }

  async function storeImage(path, file) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(DB_STORE, 'readwrite');
      transaction.objectStore(DB_STORE).put({ path, name: file.name, blob: file });
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('Falha ao guardar uma das imagens.'));
    });
  }

  async function getStoredImage(path) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const request = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get(path);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('Não foi possível recuperar uma imagem.'));
    });
  }

  function saveLocalDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
      return true;
    } catch (error) {
      notify('Não foi possível salvar o rascunho neste navegador. Exporte o pacote antes de fechar a página.');
      return false;
    }
  }

  function loadLocalDraft() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }

  function formatPrice(property) {
    const amount = Number(property.preco);
    if (!Number.isFinite(amount) || amount <= 0) return 'Consulte';
    if (String(property.moeda || 'PYG').toUpperCase() === 'PYG') {
      return `₲ ${new Intl.NumberFormat('es-PY', { maximumFractionDigits: 0 }).format(amount)}`;
    }
    return `US$ ${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(amount)}`;
  }

  function updateStats() {
    $('#statTotal').textContent = String(properties.length);
    $('#statPublished').textContent = String(properties.filter(item => item.publicado === true).length);
    $('#statAvailable').textContent = String(properties.filter(item => item.publicado === true && item.status === 'disponivel').length);
    $('#listCount').textContent = String(properties.length);
  }

  async function renderList() {
    listPreviewUrls.forEach(url => URL.revokeObjectURL(url));
    listPreviewUrls = [];
    const list = $('#adminPropertyList');
    $('#emptyAdmin').hidden = properties.length > 0;
    list.hidden = properties.length === 0;
    updateStats();
    list.innerHTML = properties.map(property => {
      const photos = Array.isArray(property.fotos) ? property.fotos : [];
      const status = property.status === 'alugado' ? 'Alugado' : property.status === 'reservado' ? 'Reservado' : 'Disponível';
      const published = property.publicado === true;
      return `<article class="admin-property">
        <div class="admin-property-image"><img class="admin-cover" data-cover-path="${escapeHTML(photos[0] || '')}" src="${escapeHTML(photos[0] || 'assets/univia-simbolo.png')}" alt="" onerror="this.src='assets/univia-simbolo.png'"></div>
        <div class="admin-property-copy">
          <h3 class="admin-property-title">${escapeHTML(property.titulo || 'Imóvel sem título')}</h3>
          <p class="admin-property-meta">${escapeHTML(property.bairro || 'Bairro não informado')} · ${escapeHTML(property.tipo || 'Imóvel')} · ${photos.length} foto(s)</p>
          <div class="admin-property-price">${formatPrice(property)} / ${escapeHTML(property.periodo || 'mês')}</div>
          <span class="mini-status ${published ? '' : 'off'}">${published ? 'Publicado' : 'Oculto'}</span>
          <span class="mini-status ${property.status === 'reservado' ? 'reserved' : property.status === 'alugado' ? 'off' : ''}">${status}</span>
          <div class="item-actions">
            <button type="button" data-edit="${escapeHTML(property.id)}">Editar</button>
            <button type="button" data-toggle-publish="${escapeHTML(property.id)}">${published ? 'Ocultar' : 'Publicar'}</button>
            <button type="button" class="delete-item" data-delete="${escapeHTML(property.id)}">Excluir</button>
          </div>
        </div>
      </article>`;
    }).join('');

    // As novas fotos podem estar guardadas apenas no IndexedDB até a exportação.
    for (const image of $$('.admin-cover[data-cover-path]')) {
      const path = image.getAttribute('data-cover-path');
      if (!path) continue;
      try {
        const record = await getStoredImage(path);
        if (record?.blob) {
          const objectUrl = URL.createObjectURL(record.blob);
          listPreviewUrls.push(objectUrl);
          image.src = objectUrl;
        }
      } catch { /* A imagem existente no repositório continua como alternativa. */ }
    }
  }

  function clearPreviewUrls() {
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    previewUrls = [];
  }

  function renderSelectedPhotos() {
    photoPreview.innerHTML = '';
    const files = [...(fileInput.files || [])];
    files.forEach((file, index) => {
      const url = URL.createObjectURL(file);
      previewUrls.push(url);
      const tile = document.createElement('div');
      tile.className = 'preview-tile';
      tile.innerHTML = `<img src="${url}" alt="Prévia da foto ${index + 1}"><span>${index + 1}</span>`;
      photoPreview.append(tile);
    });
    if (!files.length) photoPreview.innerHTML = '<small>Nenhuma foto nova selecionada.</small>';
  }

  function resetForm() {
    propertyForm.reset();
    editingId = '';
    $('#editingId').value = '';
    $('#formTitle').textContent = 'Adicionar imóvel';
    $('#savePropertyButton').innerHTML = 'Salvar imóvel <span aria-hidden="true">↗</span>';
    $('#currency').value = 'PYG';
    $('#period').value = 'mês';
    $('#status').value = 'disponivel';
    $('#published').checked = true;
    $('#bedrooms').value = '1';
    $('#bathrooms').value = '1';
    $('#replacePhotos').checked = false;
    $('#existingPhotosNote').textContent = 'A primeira foto será usada como capa do anúncio.';
    clearPreviewUrls();
    renderSelectedPhotos();
  }

  function editProperty(id) {
    const property = properties.find(item => item.id === id);
    if (!property) return;
    editingId = id;
    $('#editingId').value = id;
    $('#title').value = property.titulo || '';
    $('#propertyId').value = property.id || '';
    $('#type').value = property.tipo || 'Apartamento';
    $('#neighborhood').value = property.bairro || '';
    $('#status').value = property.status || 'disponivel';
    $('#price').value = property.preco ?? '';
    $('#currency').value = property.moeda || 'PYG';
    $('#period').value = property.periodo || 'mês';
    $('#bedrooms').value = property.quartos ?? 1;
    $('#bathrooms').value = property.banheiros ?? 1;
    $('#area').value = property.area ?? '';
    $('#furnished').value = property.mobiliado === true ? 'yes' : property.mobiliado === false ? 'no' : 'unknown';
    $('#priceReference').value = property.precoReferencia || '';
    $('#description').value = property.descricao || '';
    $('#features').value = Array.isArray(property.diferenciais) ? property.diferenciais.join('\n') : '';
    $('#mapUrl').value = property.mapa || '';
    $('#videoUrl').value = property.video || '';
    $('#published').checked = property.publicado === true;
    $('#featured').checked = property.destaque === true;
    $('#replacePhotos').checked = false;
    fileInput.value = '';
    photoPreview.innerHTML = '';
    $('#existingPhotosNote').textContent = `${(property.fotos || []).length} foto(s) já cadastrada(s). As novas fotos serão adicionadas à galeria, a menos que você marque “Substituir a galeria atual”.`;
    $('#formTitle').textContent = 'Editar imóvel';
    $('#savePropertyButton').innerHTML = 'Salvar alterações <span aria-hidden="true">↗</span>';
    $('#title').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSaveProperty(event) {
    event.preventDefault();
    const title = $('#title').value.trim();
    const id = slugify($('#propertyId').value || title);
    if (!title || !id) {
      notify('Informe o título e o identificador do imóvel.');
      return;
    }
    const duplicate = properties.some(item => item.id === id && item.id !== editingId);
    if (duplicate) {
      notify('Este identificador já está sendo usado por outro imóvel. Escolha outro.');
      $('#propertyId').focus();
      return;
    }

    const oldProperty = editingId ? properties.find(item => item.id === editingId) : null;
    const replacePhotos = $('#replacePhotos').checked;
    const photos = oldProperty && !replacePhotos ? [...(oldProperty.fotos || [])] : [];
    const files = [...(fileInput.files || [])];
    const unsupported = files.find(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type));
    if (unsupported) {
      notify('Use somente imagens JPG, PNG ou WebP.');
      return;
    }

    try {
      const stamp = Date.now();
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
        const base = slugify(file.name.replace(/\.[^.]+$/, '')) || `foto-${index + 1}`;
        const fileName = `${String(index + 1).padStart(2, '0')}-${stamp}-${base}.${extension}`;
        const path = `fotos/${id}/${fileName}`;
        await storeImage(path, file);
        photos.push(path);
        const newPaths = (() => { try { return JSON.parse(localStorage.getItem(NEW_IMAGES_KEY) || '[]'); } catch { return []; } })();
        if (!newPaths.includes(path)) newPaths.push(path);
        localStorage.setItem(NEW_IMAGES_KEY, JSON.stringify(newPaths));
      }
    } catch (error) {
      notify(error.message || 'Não foi possível guardar as fotos.');
      return;
    }

    const furnishedValue = $('#furnished').value;
    const property = {
      id,
      publicado: $('#published').checked,
      demonstracao: false,
      titulo: title,
      tipo: $('#type').value,
      bairro: $('#neighborhood').value.trim(),
      preco: Number($('#price').value || 0),
      moeda: $('#currency').value,
      periodo: $('#period').value,
      quartos: Number($('#bedrooms').value || 0),
      banheiros: Number($('#bathrooms').value || 0),
      status: $('#status').value,
      descricao: $('#description').value.trim(),
      diferenciais: $('#features').value.split(/[\n,;]+/).map(value => value.trim()).filter(Boolean),
      fotos: photos,
      video: $('#videoUrl').value.trim(),
      mapa: $('#mapUrl').value.trim(),
      atualizadoEm: today(),
      destaque: $('#featured').checked
    };
    const area = Number($('#area').value);
    if ($('#area').value.trim() && Number.isFinite(area) && area > 0) property.area = area;
    if (furnishedValue === 'yes') property.mobiliado = true;
    else if (furnishedValue === 'no') property.mobiliado = false;
    const priceReference = $('#priceReference').value.trim();
    if (priceReference) property.precoReferencia = priceReference;

    if (oldProperty) {
      const index = properties.findIndex(item => item.id === editingId);
      properties[index] = property;
    } else {
      properties.unshift(property);
    }
    saveLocalDraft();
    await renderList();
    resetForm();
    notify(oldProperty ? 'Imóvel atualizado no rascunho local!' : 'Imóvel adicionado ao catálogo local!');
  }

  async function deleteProperty(id) {
    const property = properties.find(item => item.id === id);
    if (!property || !window.confirm(`Excluir “${property.titulo}” do catálogo?`)) return;
    properties = properties.filter(item => item.id !== id);
    saveLocalDraft();
    if (editingId === id) resetForm();
    await renderList();
    notify('Imóvel removido do catálogo local. Baixe um novo pacote para publicar a alteração.');
  }

  async function togglePublished(id) {
    const property = properties.find(item => item.id === id);
    if (!property) return;
    property.publicado = property.publicado !== true;
    property.atualizadoEm = today();
    saveLocalDraft();
    await renderList();
    notify(property.publicado ? 'Imóvel marcado para publicação.' : 'Imóvel ocultado do catálogo.');
  }

  function createDataFile() {
    const config = window.UNIVIA || { whatsapp: '5533991535357', cidade: 'Ciudad del Este', pais: 'Paraguai', moedaPadrao: 'USD' };
    return `/* UNIVIA IMOBILIÁRIA — arquivo gerado pelo painel administrativo. */\nwindow.UNIVIA = ${JSON.stringify(config, null, 2)};\n\nwindow.IMOVEIS = ${JSON.stringify(properties, null, 2)};\n`;
  }

  async function exportPackage() {
    if (typeof window.JSZip !== 'function') {
      notify('A biblioteca de compactação não carregou. Recarregue o painel e tente novamente.');
      return;
    }
    const button = $('#exportButton');
    const status = $('#exportStatus');
    button.disabled = true;
    button.textContent = 'Preparando pacote...';
    status.textContent = 'Organizando os dados e as fotos adicionadas.';
    try {
      const zip = new JSZip();
      zip.file('dados/imoveis.js', createDataFile());
      const referencedPaths = new Set(properties.flatMap(property => Array.isArray(property.fotos) ? property.fotos : []));
      let includedImages = 0;
      let missingImages = 0;
      let knownNewPaths = [];
      try { knownNewPaths = JSON.parse(localStorage.getItem(NEW_IMAGES_KEY) || '[]'); } catch { knownNewPaths = []; }
      const newPathSet = new Set(Array.isArray(knownNewPaths) ? knownNewPaths : []);
      for (const path of referencedPaths) {
        if (!/^fotos\/[a-z0-9-]+\/[a-z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(path)) continue;
        const record = await getStoredImage(path);
        if (record?.blob) {
          zip.file(path, record.blob);
          includedImages += 1;
        } else if (newPathSet.has(path)) {
          // Caminho marcado como imagem recém-enviada, mas o arquivo local não está mais disponível.
          missingImages += 1;
        }
      }
      const instructions = [
        'UNIVIA IMOBILIÁRIA — ATUALIZAÇÃO DO CATÁLOGO',
        '',
        '1. Extraia este ZIP.',
        '2. Envie o conteúdo extraído para a raiz do repositório do site no GitHub.',
        '3. Quando solicitado, mescle a pasta dados e a pasta fotos com as pastas já existentes.',
        '4. Faça commit das alterações e aguarde o GitHub Pages publicar.',
        '',
        'O pacote contém dados/imoveis.js e as fotos novas adicionadas pelo painel.',
        'Fotos que já estavam no repositório não são duplicadas neste pacote.',
        'Não apague assets, css, js ou index.html do site publicado.',
        '',
        `Gerado em: ${new Date().toLocaleString('pt-BR')}`,
        `Imóveis no catálogo: ${properties.length}`,
        `Novas fotos incluídas: ${includedImages}`
      ];
      if (missingImages) instructions.push(`Observação: ${missingImages} caminho(s) de foto não foram encontrados no armazenamento local. Se forem imagens novas, selecione-as novamente no painel antes de exportar.`);
      zip.file('LEIA-ANTES-DE-ENVIAR.txt', instructions.join('\n'));
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } }, metadata => {
        status.textContent = `Compactando pacote: ${Math.round(metadata.percent)}%`;
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `univia-atualizacao-${today()}.zip`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      status.textContent = `Pacote pronto: dados do catálogo e ${includedImages} nova(s) foto(s).`;
      notify('Pacote de atualização baixado com sucesso!');
    } catch (error) {
      console.error(error);
      status.textContent = 'Não foi possível gerar o ZIP. Confira o espaço disponível no navegador.';
      notify(error.message || 'Falha ao gerar o pacote.');
    } finally {
      button.disabled = false;
      button.innerHTML = '<span aria-hidden="true">⇩</span> Baixar pacote para GitHub';
    }
  }

  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    loginError.hidden = true;
    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Verificando...';
    try {
      const digest = await sha256($('#adminPassword').value);
      if (digest !== ADMIN_PASSWORD_HASH) {
        loginError.hidden = false;
        $('#adminPassword').value = '';
        $('#adminPassword').focus();
        return;
      }
      const saved = loadLocalDraft();
      properties = Array.isArray(saved) ? saved : clone(window.IMOVEIS || []);
      loginGate.hidden = true;
      adminApp.hidden = false;
      await renderList();
      resetForm();
    } catch (error) {
      loginError.textContent = error.message || 'Não foi possível validar a senha neste navegador.';
      loginError.hidden = false;
    } finally {
      button.disabled = false;
      button.innerHTML = 'Acessar painel <span aria-hidden="true">↗</span>';
    }
  });

  $('#togglePassword').addEventListener('click', () => {
    const input = $('#adminPassword');
    input.type = input.type === 'password' ? 'text' : 'password';
    $('#togglePassword').setAttribute('aria-label', input.type === 'password' ? 'Mostrar senha' : 'Ocultar senha');
  });

  $('#logoutButton').addEventListener('click', () => {
    adminApp.hidden = true;
    loginGate.hidden = false;
    $('#adminPassword').value = '';
    loginError.hidden = true;
    resetForm();
  });

  $('#title').addEventListener('input', () => {
    if (!editingId && !$('#propertyId').dataset.touched) $('#propertyId').value = slugify($('#title').value);
  });
  $('#propertyId').addEventListener('input', event => { event.currentTarget.dataset.touched = event.currentTarget.value ? 'true' : ''; });
  fileInput.addEventListener('change', () => {
    clearPreviewUrls();
    renderSelectedPhotos();
    const count = fileInput.files?.length || 0;
    if (count > 20) notify('Você selecionou muitas fotos. Recomendamos até 20 por imóvel.');
  });
  propertyForm.addEventListener('submit', handleSaveProperty);
  $('#cancelEditButton').addEventListener('click', resetForm);
  $('#exportButton').addEventListener('click', exportPackage);
  $('#restoreButton').addEventListener('click', () => {
    if (!window.confirm('Isso descartará todas as alterações guardadas neste navegador e recarregará a versão atualmente publicada no GitHub. Continuar?')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(NEW_IMAGES_KEY);
    window.location.reload();
  });

  $('#adminPropertyList').addEventListener('click', event => {
    const edit = event.target.closest('[data-edit]');
    const remove = event.target.closest('[data-delete]');
    const publish = event.target.closest('[data-toggle-publish]');
    if (edit) editProperty(edit.getAttribute('data-edit'));
    if (remove) deleteProperty(remove.getAttribute('data-delete'));
    if (publish) togglePublished(publish.getAttribute('data-toggle-publish'));
  });

  renderSelectedPhotos();
})();
