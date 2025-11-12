
const OPENFOODFACTS_SEARCH_BASE_URL = "https://world.openfoodfacts.org/cgi/search.pl"; 


const textoCita = document.getElementById('texto-cita');
const boton = document.getElementById('btn-informacion');
const historialContainer = document.getElementById('historial-datos');

let accionSeleccionada = null;

function selectAction(action) {
    accionSeleccionada = action;
    if (textoCita) {
        // Solo la acción "nutricion" es válida ahora
        if (action === "nutricion") {
            textoCita.innerText = "Has seleccionado: Buscar por Nombre. Ahora presiona el botón para obtener la respuesta.";
        } else {
            textoCita.innerText = `Acción "${action}" no disponible. Solo se puede buscar Nutrición por Nombre.`;
        }
    }
}

if (boton) {
    boton.addEventListener('click', ejecutarAccion);
} else {
    console.error("El elemento con id 'btn-informacion' no se encontró. El botón de click no funcionará.");
}


async function ejecutarAccion() {
    if (!accionSeleccionada) {
        if (textoCita) textoCita.innerText = "Primero elige una acción.";
        return;
    }

    if (historialContainer) historialContainer.innerHTML = '<p>Cargando...</p>';

    switch (accionSeleccionada) {
        case "nutricion":
            await buscarNutricionPorNombre();
            break;
            
        case "nombre":
        case "ingredientes":
        case "aleatoria":
            // Muestra mensaje de error para las funciones eliminadas
            if (historialContainer) {
                 historialContainer.innerHTML = `<p class="error">❌ La función "${accionSeleccionada}" fue eliminada. Solo se puede buscar Nutrición por Nombre.</p>`;
            }
            break;
    }
}




async function buscarNutricionPorNombre() {
    const terminoBusqueda = prompt("Escribe el nombre del alimento a buscar (ej: yogurt natural):");
    if (!terminoBusqueda) return;

    // Construcción del ENDPOINT de Open Food Facts
    const url = `${OPENFOODFACTS_SEARCH_BASE_URL}?search_terms=${encodeURIComponent(terminoBusqueda)}&search_simple=1&action=process&json=1`;
    const opciones = { method: "GET" };

    try {
        const response = await fetch(url, opciones);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        
        // 🛑 AHORA MOSTRAMOS LOS RESULTADOS EN EL CONTENEDOR
        mostrarResultados(data, terminoBusqueda);
        
    } catch (error) {
        // Seguimos mostrando errores en consola y en el contenedor
        console.error("❌ Error buscando información nutricional:", error);
        if (historialContainer) historialContainer.innerHTML = `<p class="error">❌ Error en la búsqueda: ${error.message}.</p>`;
    }
}


function mostrarResultados(data, terminoBusqueda) {
    const productos = data.products || [];
    const numResultados = data.count || 0;
    
    let htmlContent = `<h3>Resultados de Búsqueda para: "${terminoBusqueda}"</h3>`;
    htmlContent += `<p>Total de productos encontrados: <strong>${numResultados}</strong></p>`;

    if (productos.length === 0) {
        htmlContent += `<p class="advertencia">⚠️ No se encontraron productos con ese nombre.</p>`;
    } else {
       
        const producto = productos[0];
        
  
        const nombreProducto = producto.product_name || 'Nombre Desconocido';
        const marca = producto.brands || 'Marca no registrada';
        
    
        const nutrientes = producto.nutriments || {};
        const calorias = nutrientes['energy-kcal_100g'] || 'N/D';
        const grasas = nutrientes.fat_100g || 'N/D';
        const proteinas = nutrientes.proteins_100g || 'N/D';
        const carbohidratos = nutrientes.carbohydrates_100g || 'N/D';

        htmlContent += `
            <div class="resultado-producto">
                <h4>✅ Primer Resultado Encontrado: ${nombreProducto}</h4>
                <p><strong>Marca:</strong> ${marca}</p>
                <h5>📊 Información Nutricional (por 100g)</h5>
                <ul>
                    <li><strong>Energía:</strong> ${calorias} kcal</li>
                    <li><strong>Grasas:</strong> ${grasas} g</li>
                    <li><strong>Proteínas:</strong> ${proteinas} g</li>
                    <li><strong>Carbohidratos:</strong> ${carbohidratos} g</li>
                </ul>
                <p>Para más detalles, revisa la propiedad 'products' del objeto 'data' en la consola, que contiene ${productos.length} resultados mostrados en la página.</p>
            </div>
        `;

     
        console.log(`Primer producto detallado (${nombreProducto}):`, producto);
    }
    

    if (historialContainer) {
        historialContainer.innerHTML = htmlContent;
    }
}