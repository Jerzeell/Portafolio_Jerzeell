// 1. Configuración de Supabase (¡PON TUS CLAVES AQUÍ!)
const URL_DB = 'https://brhcgnnxnoaihkbohhvg.supabase.co';
const KEY_DB = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJyaGNnbm54bm9haWhrYm9oaHZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyMTMzNjgsImV4cCI6MjA5MTc4OTM2OH0.ls5C03IRv21Ls4AEzqn4abQ2YoODGdr-MeHOWZ9V6P8'; 
const clientDB = window.supabase.createClient(URL_DB, KEY_DB);

// 2. Leer parámetros de la URL
const parametrosURL = new URLSearchParams(window.location.search);
const unidadID = parametrosURL.get('unidad') || "1"; 
const semanaID = parametrosURL.get('semana') || "1";

const isGuest = localStorage.getItem('isGuest') === 'true';
let esAdmin = false;

document.getElementById('titulo-semana').innerText = `Unidad ${unidadID} - Semana ${semanaID}`;
function volverASemanas() { window.location.href = `semanas.html?unidad=${unidadID}`; }

async function verificarRol() {
    const { data: { user } } = await clientDB.auth.getUser();
    if (!user && !isGuest) { window.location.href = 'index.html'; return; }
    document.getElementById('panel-subida').style.display = 'none';

    if (user && !isGuest) {
        const { data: perfil } = await clientDB.from('profiles').select('role').eq('id', user.id).single();
        if (perfil && perfil.role === 'admin') {
            esAdmin = true;
            document.getElementById('panel-subida').style.display = 'block';
        }
    }
    cargarArchivos();
}

// 3. Cargar los archivos (¡El Rescate de Datos!)
async function cargarArchivos() {
    const contenedor = document.getElementById('contenedor-recursos');

    // LA MAGIA: Buscamos cualquier archivo que tenga la etiqueta de la semana (Ej: "S5]")
    // Así encontramos "[U1-S5]" y "[U2-S5]" sin perder tus datos viejos.
    const { data: archivos, error } = await clientDB
        .from('recursos')
        .select('*')
        .ilike('titulo', `%S${semanaID}]%`) 
        .order('id');

    if (error) {
        contenedor.innerHTML = '<div class="tarjeta-recurso glass-panel" style="grid-column: 1 / -1;"><p style="padding: 20px; text-align: center; width: 100%; color: #ff8787;">Error al conectar con la base de datos.</p></div>';
        return;
    }

    if (archivos && archivos.length > 0) {
        contenedor.innerHTML = ''; 
        
        archivos.forEach(archivo => {
            let contenidoVisual = ''; 
            const urlMin = archivo.archivo_url.toLowerCase();
            
            if (urlMin.includes('.jpg') || urlMin.includes('.png') || urlMin.includes('.jpeg')) { 
                contenidoVisual = `<img src="${archivo.archivo_url}" class="imagen-real" alt="Vista previa">`; 
            } else if (urlMin.includes('.pdf')) { contenidoVisual = `<img src="https://img.icons8.com/color/96/pdf.png" class="icono-profesional" alt="PDF">`; 
            } else if (urlMin.includes('.doc')) { contenidoVisual = `<img src="https://img.icons8.com/color/96/ms-word.png" class="icono-profesional" alt="Word">`; 
            } else if (urlMin.includes('.xls')) { contenidoVisual = `<img src="https://img.icons8.com/color/96/ms-excel.png" class="icono-profesional" alt="Excel">`; 
            } else if (urlMin.includes('.zip') || urlMin.includes('.rar')) { contenidoVisual = `<img src="https://img.icons8.com/color/96/archive.png" class="icono-profesional" alt="Comprimido">`; 
            } else if (urlMin.includes('.ppt')) { contenidoVisual = `<img src="https://img.icons8.com/color/96/ms-powerpoint.png" class="icono-profesional" alt="PowerPoint">`; 
            } else { contenidoVisual = `<img src="https://img.icons8.com/color/96/document.png" class="icono-profesional" alt="Archivo">`; }

            let accionesHtml = `<a href="${archivo.archivo_url}" target="_blank" class="btn-descargar">Descargar</a>`;
            if (esAdmin) {
                accionesHtml += `<button onclick="eliminarArchivo(${archivo.id})" class="btn-eliminar" style="display:inline-block; margin-left:10px;">Eliminar</button>`;
            }

            // Limpiamos la etiqueta para que se vea bonito (quita [U1-S5] o [U2-S5])
            let tituloLimpio = archivo.titulo.replace(/\[U\d+-S\d+\]\s*/g, '');

            contenedor.innerHTML += `
                <div class="tarjeta-recurso glass-panel">
                    <div class="recurso-icono-zona">${contenidoVisual}</div>
                    <div class="recurso-info-zona">
                        <h4 class="recurso-titulo" title="${tituloLimpio}">${tituloLimpio}</h4>
                        <div class="recurso-acciones">${accionesHtml}</div>
                    </div>
                </div>
            `;
        });
    } else {
        contenedor.innerHTML = '<div class="tarjeta-recurso glass-panel" style="grid-column: 1 / -1;"><p style="padding: 20px; text-align: center; width: 100%; color: var(--texto-gris);">No hay archivos en esta semana todavía.</p></div>';
    }
}

// 4. Subir nuevo archivo
document.getElementById('formulario-archivo').onsubmit = async (e) => {
    e.preventDefault();
    if (!esAdmin) return;

    const tituloInput = document.getElementById('titulo-archivo').value;
    const archivoInput = document.getElementById('archivo-fisico').files[0];
    const msj = document.getElementById('mensaje-subida');
    msj.style.display = 'block';

    const nombreUnico = `${Date.now()}_${archivoInput.name}`;
    const { data: uploadData, error: uploadError } = await clientDB.storage.from('archivos').upload(nombreUnico, archivoInput);

    if (uploadError) { alert("Error: " + uploadError.message); msj.style.display = 'none'; return; }

    const { data: publicUrlData } = clientDB.storage.from('archivos').getPublicUrl(nombreUnico);
    
    // Lo guardamos con la etiqueta correcta de la unidad actual
    const tituloConEtiqueta = `[U${unidadID}-S${semanaID}] ${tituloInput}`;
    
    await clientDB.from('recursos').insert([{ titulo: tituloConEtiqueta, archivo_url: publicUrlData.publicUrl }]);

    msj.style.display = 'none';
    document.getElementById('formulario-archivo').reset();
    cargarArchivos();
};

window.eliminarArchivo = async (id) => {
    if (!esAdmin) return;
    if (confirm("¿Seguro que deseas eliminar este archivo?")) {
        await clientDB.from('recursos').delete().eq('id', id);
        cargarArchivos();
    }
};

verificarRol();