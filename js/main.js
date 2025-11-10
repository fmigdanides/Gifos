document.addEventListener('DOMContentLoaded', () => {                               //Configuracion del DOM
  const RECOMMENDED = ['cats','memes','funny','dogs','coding','movies'];            //Categorias recomendadas
  const apiKey = window.GIPHY_API_KEY || 'sZcVjxVhFmDZL0ZT1EPnUjlUZX8zHgYv';
  const gallery = document.getElementById('gallery');
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  const recommendedEl = document.getElementById('recommended');
  const trendingBtn = document.getElementById('btn-trending');
  const misGifosLink = document.getElementById('mis-gifos-link');

  RECOMMENDED.forEach(tag => {                                                     //Crear etiquetas recomendadas
    const btn = document.createElement('button');
    btn.className = 'btn btn-outline-secondary tag-btn';
    btn.textContent = tag;
    btn.addEventListener('click', () => fetchAndRender(tag));
    recommendedEl.appendChild(btn);
  });

  searchBtn.addEventListener('click', () => {                                     //Busqueda
    const q = searchInput.value.trim();
    if (q) fetchAndRender(q);
  });
  searchInput.addEventListener('keypress', (e) => {                              //Busca apretando enter
    if (e.key === 'Enter') searchBtn.click();
  });
  trendingBtn && trendingBtn.addEventListener('click', () => fetchTrending());   //Muestras GIF guardados

  misGifosLink && misGifosLink.addEventListener('click', (e) => {
    e.preventDefault();
    renderLocalGifos();
    window.scrollTo({top:0, behavior:'smooth'});
  });

  const themeSelect = document.getElementById('theme-select');                    //Cambio de tema
  const themeLink = document.getElementById('theme-link');
  if (themeSelect) {
    themeSelect.value = localStorage.getItem('g_theme') || 'light';
    applyTheme(themeSelect.value);
    themeSelect.addEventListener('change', () => {
      localStorage.setItem('g_theme', themeSelect.value);
      applyTheme(themeSelect.value);
    });
  }

  function applyTheme(name) {                                                    //Cambio de color entre oscuro y claro
    if (name === 'dark') { themeLink.href = 'css/dark-theme.css'; }
    else { themeLink.href = 'css/light-theme.css'; }
  }

  async function fetchAndRender(q) {                                             //Buscar por palabra clave
    gallery.innerHTML = '<p class="text-center">Cargando...</p>';            
    try {
      const resp = await fetch(`https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=${encodeURIComponent(q)}&limit=24`);
      const json = await resp.json();
      renderGallery(json.data || []);
    } catch (err) {
      gallery.innerHTML = '<p class="text-danger">Error al traer resultados.</p>';
      console.error(err);
    }
  }

  async function fetchTrending() {                                              //Cargar GIFs en tendencia              
    gallery.innerHTML = '<p class="text-center">Cargando trending...</p>';
    try {
      const resp = await fetch(`https://api.giphy.com/v1/gifs/trending?api_key=${apiKey}&limit=24`);
      const json = await resp.json();
      renderGallery(json.data || []);
    } catch (err) {
      gallery.innerHTML = '<p class="text-danger">Error al traer trending.</p>';
      console.error(err);
    }
  }

  function renderGallery(items) {                                               //Renderizar la galeria de GIFS
    if (!items.length) {
      gallery.innerHTML = '<p class="text-center">No se encontraron resultados.</p>';
      return;
    }
    gallery.innerHTML = '';
    items.forEach(it => {
      const col = document.createElement('div');
      col.className = 'col-6 col-md-4 col-lg-3';
      const card = document.createElement('div');                               //Tarjetas de los GiFs
      card.className = 'card-gif p-1';
      const img = document.createElement('img');
      img.src = it.images && it.images.fixed_width && it.images.fixed_width.url ? it.images.fixed_width.url : '';
      img.alt = it.title || 'GIF';
      card.appendChild(img);
      const info = document.createElement('div');                               //Seccion de informacion y botones
      info.className = 'p-2';
      info.innerHTML = `<p class="mb-1" style="font-size:0.9rem">${(it.title || 'GIF')}</p>`;
      const controls = document.createElement('div');                           //Controles guardar/abrir
      controls.className = 'd-flex justify-content-between align-items-center';
      const saveBtn = document.createElement('button');
      saveBtn.className = 'btn btn-sm btn-outline-primary';
      saveBtn.textContent = 'Guardar';
      saveBtn.addEventListener('click', () => saveGifToLocal(it));
      const openLink = document.createElement('a');
      openLink.className = 'btn btn-sm btn-primary';
      openLink.href = it.images && it.images.original && it.images.original.url ? it.images.original.url : '#';
      openLink.target = '_blank';
      openLink.rel = 'noopener';
      openLink.textContent = 'Abrir';
      controls.appendChild(saveBtn);
      controls.appendChild(openLink);
      info.appendChild(controls);
      card.appendChild(info);
      col.appendChild(card);
      gallery.appendChild(col);
    });
  }

  function saveGifToLocal(item) {                                               //Guardar GIF en LocalStorage
    const key = 'misGifos';
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    const toSave = {
      id: item.id,
      title: item.title,
      url: item.images && item.images.original && item.images.original.url ? item.images.original.url : ''
    };
    if (!stored.find(s => s.id === toSave.id)) {                                //Evita duplicados
      stored.unshift(toSave);
      localStorage.setItem(key, JSON.stringify(stored));
      alert('GIF guardado en Mis GifOS');
    } else {
      alert('Ya está guardado');
    }
  }

  function renderLocalGifos() {                                                 //Muestra GIFs guardados
    const key = 'misGifos';
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    gallery.innerHTML = '';
    if (!stored.length) {
      gallery.innerHTML = '<p class="text-center">No hay GifOS guardados.</p>';
      return;
    }
    stored.forEach(it => {
      const col = document.createElement('div');
      col.className = 'col-6 col-md-4 col-lg-3';
      const card = document.createElement('div');
      card.className = 'card-gif p-1';
      const img = document.createElement('img');
      img.src = it.url;
      img.alt = it.title || 'GIF';
      card.appendChild(img);
      const info = document.createElement('div');
      info.className = 'p-2';
      info.innerHTML = `<p class="mb-1" style="font-size:0.9rem">${(it.title || 'GIF')}</p>`;
      card.appendChild(info);
      col.appendChild(card);
      gallery.appendChild(col);
    });
  }

  fetchTrending();                                                              //Muestra los trending al abrir la pagina
});