// 1. Conexión y carga inicial segura de datos
document.addEventListener("DOMContentLoaded", () => {
    // Verificar que estemos en la página de contenido antes de ejecutar lógica del DOM
    if (document.getElementById("cards-container")) {
        inicializarApp();
    }
});

// Lista predeterminada requerida por la rúbrica del proyecto
const personajesPredeterminados = [
    {
        id: 1,
        nombrePersonaje: "Peter Parker (Earth-616)",
        descripción: "El amigable vecino original. Obtuvo sus poderes tras la picadura de una araña radiactiva.",
        habilidades: ["Fuerza proporcional", "Sentido arácnido", "Lanzadores de telaraña mecánicos"],
        url_imagen: "https://images.unsplash.com/photo-1604200213928-ba3cf4fc8436?q=80&w=500&auto=format&fit=crop", 
        edad: 25,
        altura: 178,
        esVillano: false
    },
    {
        id: 2,
        nombrePersonaje: "Green Goblin (Norman Osborn)",
        descripción: "Científico brillante y líder de Oscorp que se volvió loco tras probar su propia fórmula de supersoldado.",
        habilidades: ["Fuerza sobrehumana", "Intelecto nivel genio", "Planeador armado", "Bombas de calabaza"],
        url_imagen: "https://images.unsplash.com/photo-1620336655055-088d06e36bf0?q=80&w=500&auto=format&fit=crop",
        edad: 50,
        altura: 180,
        esVillano: true
    }
];

// Obtener datos guardados o usar los predeterminados
let listaPersonajes = JSON.parse(localStorage.getItem("spider_characters")) || personajesPredeterminados;
let modoEdicion = false;

function inicializarApp() {
    renderizarTarjetas();
    configurarEventos();
}

// 2. Función para mostrar elementos de la lista en tarjetas (Render)
function renderizarTarjetas() {
    const container = document.getElementById("cards-container");
    container.innerHTML = ""; // Limpiar contenedor

    listaPersonajes.forEach(personaje => {
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("card");
        if (personaje.esVillano) tarjeta.classList.add("villano");

        // Convertir el array de habilidades a etiquetas HTML
        const habilidadesHTML = personaje.habilidades.map(h => `<span class="tag">${h}</span>`).join("");

        tarjeta.innerHTML = `
            <img src="${personaje.url_imagen}" alt="${personaje.nombrePersonaje}">
            <div class="card-body">
                <h4>${personaje.nombrePersonaje} ${personaje.esVillano ? '🦹‍♂️' : '🦸‍♂️'}</h4>
                <p><strong>Edad:</strong> ${personaje.edad} años | <strong>Altura:</strong> ${personaje.altura} cm</p>
                <p>${personaje.descripción}</p>
                <div class="habilidades-container">${habilidadesHTML}</div>
                <hr>
                <button onclick="prepararActualizacion(${personaje.id})">Editar ✏️</button>
                <button class="btn-secondary" onclick="eliminarPersonaje(${personaje.id})">Eliminar 🗑️</button>
            </div>
        `;
        container.appendChild(tarjeta);
    });
    
    // Sincronizar siempre con LocalStorage para persistencia
    localStorage.setItem("spider_characters", JSON.stringify(listaPersonajes));
}

// 3. Configuración de capturadores de eventos del formulario y ordenamiento
function configurarEventos() {
    const formulario = document.getElementById("personaje-form");
    const btnCancelar = document.getElementById("btn-cancelar");
    
    formulario.addEventListener("submit", (e) => {
        e.preventDefault();
        guardarPersonaje();
    });

    btnCancelar.addEventListener("click", () => {
        limpiarFormulario();
    });

    // Eventos de Ordenamiento
    document.getElementById("btn-ordenar-nombre").addEventListener("click", ordenarPorNombre);
    document.getElementById("btn-ordenar-edad").addEventListener("click", ordenarPorEdad);
}

// 4. Función para agregar / actualizar elementos de la lista
function guardarPersonaje() {
    const id = document.getElementById("personaje-id").value;
    const nombre = document.getElementById("nombre").value;
    const descripcion = document.getElementById("descripcion").value;
    // Dividir los textos por comas y limpiar espacios vacíos
    const habilidades = document.getElementById("habilidades").value.split(",").map(h => h.trim());
    const url_imagen = document.getElementById("url_imagen").value;
    const edad = parseInt(document.getElementById("edad").value);
    const altura = parseInt(document.getElementById("altura").value);
    const esVillano = document.getElementById("esVillano").checked;

    if (modoEdicion) {
        // --- FUNCIÓN ACTUALIZAR ---
        listaPersonajes = listaPersonajes.map(p => {
            if (p.id === parseInt(id)) {
                return { id: p.id, nombrePersonaje: nombre, descripción: descripcion, habilidades, url_imagen, edad, altura, esVillano };
            }
            return p;
        });
        modoEdicion = false;
    } else {
        // --- FUNCIÓN AGREGAR ---
        const nuevoPersonaje = {
            id: Date.now(), // ID único basado en tiempo
            nombrePersonaje: nombre,
            descripción: descripcion,
            habilidades: habilidades,
            url_imagen: url_imagen,
            edad: edad,
            altura: altura,
            esVillano: esVillano
        };
        listaPersonajes.push(nuevoPersonaje);
    }

    renderizarTarjetas();
    limpiarFormulario();
}

// Mapea los datos del personaje seleccionado de vuelta al formulario para edición
window.prepararActualizacion = function(id) {
    const personaje = listaPersonajes.find(p => p.id === id);
    if (!personaje) return;

    document.getElementById("personaje-id").value = personaje.id;
    document.getElementById("nombre").value = personaje.nombrePersonaje;
    document.getElementById("descripcion").value = personaje.descripción;
    document.getElementById("habilidades").value = personaje.habilidades.join(", ");
    document.getElementById("url_imagen").value = personaje.url_imagen;
    document.getElementById("edad").value = personaje.edad;
    document.getElementById("altura").value = personaje.altura;
    document.getElementById("esVillano").checked = personaje.esVillano;

    // Cambiar la UI al modo edición
    document.getElementById("form-title").innerText = "Editar Personaje 🕸️";
    document.getElementById("btn-submit").innerText = "Actualizar Cambios";
    document.getElementById("btn-cancelar").style.display = "inline-block";
    modoEdicion = true;
    
    // Subir suavemente la pantalla hacia el formulario
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 5. Función para eliminar elementos de la lista
window.eliminarPersonaje = function(id) {
    if (confirm("¿Seguro que deseas eliminar este personaje de la base de datos?")) {
        listaPersonajes = listaPersonajes.filter(p => p.id !== id);
        renderizarTarjetas();
        if (modoEdicion) limpiarFormulario();
    }
}

// 6. Función para ordenar por nombrePersonaje (A-Z)
function ordenarPorNombre() {
    listaPersonajes.sort((a, b) => a.nombrePersonaje.localeCompare(b.nombrePersonaje));
    renderizarTarjetas();
}

// 7. Función para ordenar por edad (Menor a Mayor)
function ordenarPorEdad() {
    listaPersonajes.sort((a, b) => a.edad - b.edad);
    renderizarTarjetas();
}

// Utilidades del Formulario
function limpiarFormulario() {
    document.getElementById("personaje-form").reset();
    document.getElementById("personaje-id").value = "";
    document.getElementById("form-title").innerText = "Agregar Personaje";
    document.getElementById("btn-submit").innerText = "Guardar Personaje";
    document.getElementById("btn-cancelar").style.display = "none";
    modoEdicion = false;
}