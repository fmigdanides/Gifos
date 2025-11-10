//Control de la camara, grabacion y guardado

let recorder;
let stream;
const preview = document.getElementById('preview');                                 //Elementos principales del DOM
const btnStart = document.getElementById('btn-start');
const btnRecord = document.getElementById('btn-record');
const btnStop = document.getElementById('btn-stop');
const btnUpload = document.getElementById('btn-upload');
const previewArea = document.getElementById('preview-area');
const misGifosContainer = document.getElementById('mis-gifos');
const API_KEY = window.GIPHY_API_KEY || 'sZcVjxVhFmDZL0ZT1EPnUjlUZX8zHgYv';

document.addEventListener('DOMContentLoaded', () => { renderMisGifos(); });         //Carga de GIFs guardados

btnStart && btnStart.addEventListener('click', async () => {                        //Inicia la camara
  try {                                                                             //Solicita acceso a la camara
    stream = await navigator.mediaDevices.getUserMedia({ video: { height: { max: 480 } }, audio: false });
    preview.srcObject = stream;                                                     ///Muestra el video
    preview.play();
    if (btnRecord) btnRecord.disabled = false;                                      //Habilita el boton de guardar
    if (btnStart) btnStart.disabled = true;
  } catch (err) {
    alert('Error al acceder a la cámara: ' + err.message);
  }
});

btnRecord && btnRecord.addEventListener('click', () => {                            //Grabar GIF
  recorder = RecordRTC(stream, { type: 'gif', frameRate: 1, quality: 10, width: 360, hidden: 240 });   //Crea un recorder para pasar el video en GIF
  recorder.startRecording();
  btnRecord.disabled = true;
  btnStop.disabled = false;
  btnUpload.disabled = true;
});

btnStop && btnStop.addEventListener('click', async () => {                          //Detener Grabacion
  recorder.stopRecording(async () => {
    const blob = recorder.getBlob();                                                //Se obtiene el blob
    const url = URL.createObjectURL(blob);
    previewArea.innerHTML = '';                                                     //Muestra previa del GIF grabado
    const img = document.createElement('img');
    img.src = url;
    img.width = 320;
    previewArea.appendChild(img);
    btnUpload.disabled = false;                                                     //Habilita el boton de subir
    btnStop.disabled = true;
    window._lastRecordedBlob = blob;
  });
});

btnUpload && btnUpload.addEventListener('click', async () => {                      //Subir a Giphy
  if (!window._lastRecordedBlob) return alert('No hay grabación lista.');
  btnUpload.disabled = true;
  btnUpload.textContent = 'Subiendo...';
  try {
    const form = new FormData();
    form.append('file', window._lastRecordedBlob, 'myGif.gif');
    const resp = await fetch(`https://upload.giphy.com/v1/gifs?api_key=${API_KEY}`, {      //Llamada a la API de subida
      method: 'POST',
      body: form
    });
    const json = await resp.json();
    if (json.meta && json.meta.status === 200 && json.data && json.data.id) {              //Si la subida fue exitosa, aporta la url final del gif
      const gifId = json.data.id;
      const info = await fetch(`https://api.giphy.com/v1/gifs/${gifId}?api_key=${API_KEY}`);
      const js = await info.json();
      const gifUrl = js.data && js.data.images && js.data.images.original && js.data.images.original.url;
      saveToLocalAfterUpload(gifId, gifUrl);                                               //Se guarda el GIF en LocalStorage
      alert('GIF subido con éxito. Se guardó en Mis GifOS.');
      renderMisGifos();
    } else {
      console.warn('Respuesta subida:', json);
      alert('Subida completada (respuesta de la API no estándar). Revisa consola.');
    }
  } catch (err) {
    console.error(err);
    alert('Error al subir: ' + err.message);
  } finally {
    btnUpload.disabled = false;
    btnUpload.textContent = 'Subir a Giphy';
  }
});

function saveToLocalAfterUpload(id, url) {                                                 //Guardar en LocalStorage
  if (!url) return;
  const key = 'misGifos';
  const stored = JSON.parse(localStorage.getItem(key) || '[]');
  stored.unshift({ id, url, title: 'Gif subido por mi' });
  localStorage.setItem(key, JSON.stringify(stored));
}

function renderMisGifos() {                                                                //Renderizar mis Gifos
  const key = 'misGifos';
  const stored = JSON.parse(localStorage.getItem(key) || '[]');
  misGifosContainer.innerHTML = '';
  if (!stored.length) {
    misGifosContainer.innerHTML = '<p>No hay GifOS guardados localmente.</p>';
    return;
  }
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
    info.innerHTML = `<small>${it.title}</small>`;
    card.appendChild(info);
    col.appendChild(card);
    misGifosContainer.appendChild(col);
  });