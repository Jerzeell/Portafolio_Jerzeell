// 1. Leer qué unidad seleccionó el usuario
const parametrosURL = new URLSearchParams(window.location.search);
const unidadID = parseInt(parametrosURL.get('unidad')) || 1;

if (!unidadID) {
    window.location.href = 'index.html'; 
}

// --- DICCIONARIO DE TEMAS ---
const temasPorUnidad = {
    "1": { 
        1: { titulo: "Concepto de Arquitectura de Software", imagenUrl: "https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=800" },
        2: { titulo: "Estándares Internacionales", imagenUrl: "https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=800" },
        3: { titulo: "Diseño Arquitectónico", imagenUrl: "https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=800" },
        4: { titulo: "Evaluación y Despliegue", imagenUrl: "https://images.pexels.com/photos/270408/pexels-photo-270408.jpeg?auto=compress&cs=tinysrgb&w=800" }
    },
    // Si quieres ponerle nombre a las semanas 5, 6, 7, 8... lo haces aquí adentro del "2":
    "2": {
        5: { titulo: "Patrones Creacionales", imagenUrl: "https://images.pexels.com/photos/574069/pexels-photo-574069.jpeg?auto=compress&cs=tinysrgb&w=800" }
    }
};

const imagenDefecto = "https://images.pexels.com/photos/574069/pexels-photo-574069.jpeg?auto=compress&cs=tinysrgb&w=800"; 

// Título principal
let tituloCabecera = unidadID === 1 ? "Unidad 1: Fundamentos de Arquitectura de Software" : `Unidad ${unidadID}`;
document.getElementById('titulo-pagina').innerText = tituloCabecera;

// 2. LÓGICA MATEMÁTICA PARA SEMANAS CONSECUTIVAS (1 al 16)
const contenedorSemanas = document.getElementById('contenedor-semanas');
contenedorSemanas.innerHTML = ''; 

// Calculamos dónde empieza y dónde termina esta unidad
let semanaInicio = (unidadID - 1) * 4 + 1; // Ej: Unidad 2 -> (2-1)*4 + 1 = Semana 5
let semanaFin = unidadID * 4;              // Ej: Unidad 2 -> 2*4 = Semana 8

for (let i = semanaInicio; i <= semanaFin; i++) {
    const enlaceRecursos = `recursos.html?unidad=${unidadID}&semana=${i}`;
    
    let datosSemana = { titulo: "Material de estudio y archivos de la semana", imagenUrl: imagenDefecto };
    
    if (temasPorUnidad[unidadID] && temasPorUnidad[unidadID][i]) {
        datosSemana = temasPorUnidad[unidadID][i];
    }
    
    contenedorSemanas.innerHTML += `
        <div class="tarjeta-semana">
            <div class="semana-img-contenedor">
                <img src="${datosSemana.imagenUrl}" alt="Semana ${i}" class="semana-img">
            </div>
            <div class="semana-cuerpo">
                <span style="color: #8b5cf6; margin-bottom: 10px; font-weight: 800; font-size: 0.85em; text-transform: uppercase;">Semana 0${i}</span>
                <h3>${datosSemana.titulo}</h3>
                <p>${datosSemana.titulo === "Material de estudio y archivos de la semana" ? "Explora los recursos y evidencias de aprendizaje correspondientes a esta sesión." : datosSemana.titulo}</p>
                <a href="${enlaceRecursos}" class="btn-entrar">Ver Material →</a>
            </div>
        </div>
    `;
}