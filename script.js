const API_KEY = "8459e5c1c3164b9988d566ccf1757e5a";

const darkToggle = document.getElementById("dark-mode-toggle");
const form = document.getElementById("recipe-form");
const ingredientsEl = document.getElementById("ingredients");
const cuisineEl = document.getElementById("cuisine");
const servingsEl = document.getElementById("servings");
const loadingEl = document.getElementById("loading");
const resultEl = document.getElementById("recipe-result");

// Modo oscuro inicial
if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark-mode");
  darkToggle.checked = true;
}

darkToggle.addEventListener("change", () => {
  const isDark = darkToggle.checked;
  document.body.classList.toggle("dark-mode", isDark);
  localStorage.setItem("darkMode", isDark);
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const ingredients = ingredientsEl.value.trim();
  const cuisine = cuisineEl.value.trim();
  const servings = parseInt(servingsEl.value, 10) || 1;

  if (!ingredients) {
    alert("Por favor escribe al menos un ingrediente.");
    return;
  }

  loadingEl.style.display = "block";
  resultEl.innerHTML = "";

  try {
    const offset = Math.floor(Math.random() * 10);
    const number = 5;

    // 🔹 1️⃣ Intento con ingredientes + tipo de cocina
    let url = `https://api.spoonacular.com/recipes/complexSearch?apiKey=${API_KEY}&includeIngredients=${encodeURIComponent(ingredients)}&number=${number}&offset=${offset}&addRecipeInformation=true`;
    if (cuisine) url += `&cuisine=${encodeURIComponent(cuisine)}`;

    let res = await fetch(url);
    if (!res.ok) throw new Error("Error en la búsqueda: " + res.status);
    let data = await res.json();

    // 🔹 2️⃣ Si no hay resultados, intentamos solo con ingredientes
    if (!data.results || data.results.length === 0) {
      console.warn("Sin resultados con tipo de cocina, probando solo ingredientes...");
      const fallbackUrl = `https://api.spoonacular.com/recipes/complexSearch?apiKey=${API_KEY}&includeIngredients=${encodeURIComponent(ingredients)}&number=${number}&offset=${offset}&addRecipeInformation=true`;
      res = await fetch(fallbackUrl);
      if (!res.ok) throw new Error("Error en búsqueda alternativa: " + res.status);
      data = await res.json();
    }

    if (!data.results || data.results.length === 0) {
      resultEl.innerHTML = `<p style="color:#d9534f;">❌ No se encontraron recetas con esos parámetros.</p>`;
      return;
    }

    // 🔹 Elegir receta aleatoria
    const recipe = data.results[Math.floor(Math.random() * data.results.length)];

    // 🔹 Procesar instrucciones
    let instructionsHtml = "";
    if (recipe.analyzedInstructions && recipe.analyzedInstructions.length > 0) {
      const steps = recipe.analyzedInstructions[0].steps || [];
      instructionsHtml = steps.length
        ? `<ol>${steps.map(s => `<li>${s.step}</li>`).join("")}</ol>`
        : "";
    }
    if (!instructionsHtml) {
      if (recipe.instructions) instructionsHtml = `<p>${recipe.instructions}</p>`;
      else if (recipe.summary) instructionsHtml = `<p>${recipe.summary.replace(/<\/?[^>]+(>|$)/g, "")}</p>`;
      else instructionsHtml = `<p>No hay instrucciones detalladas. <a href="${recipe.sourceUrl}" target="_blank" rel="noopener">Ver fuente</a></p>`;
    }

    // 🔹 Renderizar resultado
    resultEl.innerHTML = `
      <div class="recipe-card">
        <h2>${recipe.title}</h2>
        ${recipe.image ? `<img src="${recipe.image}" alt="${recipe.title}">` : ""}
        <p><strong>🍽️ Porciones sugeridas:</strong> ${recipe.servings || servings}</p>
        <p><a href="${recipe.sourceUrl}" target="_blank" rel="noopener">🔗 Ver receta completa</a></p>
        <h3>📝 Instrucciones</h3>
        ${instructionsHtml}
      </div>
    `;
  } catch (err) {
    console.error(err);
    resultEl.innerHTML = `<p style="color:#d9534f;">⚠️ Ocurrió un error al obtener la receta. Revisa la consola.</p>`;
  } finally {
    loadingEl.style.display = "none";
  }
});