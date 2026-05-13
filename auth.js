// 1. Configuración de Supabase (Tus credenciales reales)
const URL_DB = 'https://brhcgnnxnoaihkbohhvg.supabase.co';
const KEY_DB = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJyaGNnbm54bm9haWhrYm9oaHZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyMTMzNjgsImV4cCI6MjA5MTc4OTM2OH0.ls5C03IRv21Ls4AEzqn4abQ2YoODGdr-MeHOWZ9V6P8';
const clientDB = window.supabase.createClient(URL_DB, KEY_DB);

// 2. Elementos del Modal
const modal = document.getElementById('modal-auth');
const tituloModal = document.getElementById('modal-titulo');
const btnCerrar = document.getElementById('cerrar-modal');
const btnAccion = document.getElementById('btn-accion-auth');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

let modoActual = 'login'; 

// 3. Controlar Modal
document.getElementById('btn-abrir-login').onclick = () => {
    modoActual = 'login'; tituloModal.innerText = 'Iniciar Sesión';
    btnAccion.innerText = 'Entrar'; modal.style.display = 'flex';
};

document.getElementById('btn-abrir-registro').onclick = () => {
    modoActual = 'registro'; tituloModal.innerText = 'Crear Cuenta';
    btnAccion.innerText = 'Registrarse'; modal.style.display = 'flex';
};

btnCerrar.onclick = () => modal.style.display = 'none';
window.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

// 4. Iniciar Sesión / Registrarse
btnAccion.onclick = async () => {
    const email = emailInput.value;
    const password = passwordInput.value;
    if (!email || !password) { alert("Llena todos los campos."); return; }

    btnAccion.innerText = "Procesando...";

    if (modoActual === 'registro') {
        const { error } = await clientDB.auth.signUp({ email, password });
        if (error) alert("Error: " + error.message);
        else { alert("¡Registro exitoso! Ya puedes iniciar sesión."); modal.style.display = 'none'; }
    } else {
        const { error } = await clientDB.auth.signInWithPassword({ email, password });
        if (error) alert("Error de credenciales.");
        else {
            // SOLUCIÓN 1: Mantenemos al Admin en la página principal para que elija su Unidad
            localStorage.setItem('isGuest', 'false');
            alert("¡Sesión iniciada con éxito como Administrador!");
            modal.style.display = 'none'; 
            emailInput.value = ''; // Limpiamos las cajas de texto
            passwordInput.value = '';
        }
    }
    btnAccion.innerText = modoActual === 'login' ? 'Entrar' : 'Registrarse';
};

// 5. Cargar Unidades
async function cargarUnidadesPublicas() {
    const contenedor = document.getElementById('contenedor-unidades');
    
    const { data: unidades, error } = await clientDB.from('unidades').select('*').order('id');
    
    let unidadesFinales = unidades;

    if (error || !unidades || unidades.length === 0) {
        unidadesFinales = [
            { id: 1, titulo: "Introducción a la Arquitectura", descripcion: "Conceptos básicos, roles del arquitecto y ciclo de vida." },
            { id: 2, titulo: "Patrones de Diseño", descripcion: "Soluciones probadas a problemas comunes de software." },
            { id: 3, titulo: "Estilos Arquitectónicos", descripcion: "Modelos estructurales como microservicios y monolitos." },
            { id: 4, titulo: "Evaluación y Despliegue", descripcion: "Técnicas de prueba, integración y puesta en producción." }
        ];
    }
    
    contenedor.innerHTML = '';
    unidadesFinales.forEach(unidad => {
        contenedor.innerHTML += `
            <div class="tarjeta-unidad glass-panel">
                <span style="background: var(--gradiente-primario); -webkit-background-clip: text; color: transparent; font-size: 3.5em; font-weight: 700; line-height: 1;">0${unidad.id}</span>
                
                <h3 style="margin: 15px 0 10px 0; font-size: 1.3em;">${unidad.titulo}</h3>
                
                <p style="color: var(--texto-gris); font-size: 0.9em; flex-grow: 1; margin-bottom: 25px;">
                    ${unidad.descripcion}
                </p>
                
                <button onclick="abrirUnidad(${unidad.id})" class="btn-entrar" style="width: 100%;">Ver Semanas →</button>
            </div>
        `;
    });
}

// SOLUCIÓN 2: Lógica inteligente que respeta si eres Admin o Invitado
window.abrirUnidad = async (idUnidad) => {
    // Verificamos si hay alguien logueado en Supabase
    const { data: { user } } = await clientDB.auth.getUser();
    
    if (!user) {
        // Solo eres invitado si NO iniciaste sesión
        localStorage.setItem('isGuest', 'true');
    } else {
        // Si tienes sesión (eres Admin), el sistema recuerda que NO eres invitado
        localStorage.setItem('isGuest', 'false');
    }
    
    // Ahora sí, viajamos a la página de semanas con tus permisos intactos
    window.location.href = `semanas.html?unidad=${idUnidad}`;
};

// Iniciar
cargarUnidadesPublicas();