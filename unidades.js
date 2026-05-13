// 1. Configuración de Supabase
const URL_DB = 'https://brhcgnnxnoaihkbohhvg.supabase.co';
const KEY_DB = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJyaGNnbm54bm9haWhrYm9oaHZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyMTMzNjgsImV4cCI6MjA5MTc4OTM2OH0.ls5C03IRv21Ls4AEzqn4abQ2YoODGdr-MeHOWZ9V6P8';
const clientDB = window.supabase.createClient(URL_DB, KEY_DB);

const isGuest = localStorage.getItem('isGuest') === 'true';

// 2. Verificar sesión
async function verificarSesion() {
    const { data: { user } } = await clientDB.auth.getUser();

    if (!user && !isGuest) {
        window.location.href = 'index.html';
        return;
    }
    cargarUnidades();
}

// 3. Cargar las unidades y dibujarlas como Tarjetas de Cristal
async function cargarUnidades() {
    const { data: unidades, error } = await clientDB.from('unidades').select('*').order('id');

    if (error) {
        document.getElementById('contenedor-unidades').innerHTML = '<p>Error al cargar el contenido.</p>';
        return;
    }

    const contenedor = document.getElementById('contenedor-unidades');
    contenedor.innerHTML = '';

    unidades.forEach(unidad => {
        contenedor.innerHTML += `
            <div class="tarjeta-unidad glass-panel">
                <span style="background: var(--gradiente-primario); -webkit-background-clip: text; color: transparent; font-size: 3.5em; font-weight: 700; line-height: 1;">0${unidad.id}</span>
                
                <h3 style="margin: 15px 0 10px 0; font-size: 1.3em;">${unidad.titulo}</h3>
                
                <p style="color: var(--texto-gris); font-size: 0.9em; flex-grow: 1; margin-bottom: 25px;">
                    ${unidad.descripcion || 'Material correspondiente a esta unidad del curso.'}
                </p>
                
                <button onclick="window.location.href='semanas.html?unidad=${unidad.id}'" class="btn-entrar" style="width: 100%;">Ver Semanas</button>
            </div>
        `;
    });
}

// 4. Cerrar Sesión
document.getElementById('btn-cerrar-sesion').onclick = async () => {
    localStorage.removeItem('isGuest');
    await clientDB.auth.signOut();
    window.location.href = 'index.html';
};

// Iniciar
verificarSesion();