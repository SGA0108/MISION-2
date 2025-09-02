// ===============================
// Menú lateral (en todas las páginas)
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menu-btn");
  const sideMenu = document.getElementById("sideMenu");
  const closeBtn = document.getElementById("close-btn");

  if(menuBtn && sideMenu){
    menuBtn.addEventListener("click", () => sideMenu.classList.add("open"));
  }
  if(closeBtn && sideMenu){
    closeBtn.addEventListener("click", () => sideMenu.classList.remove("open"));
  }

  // Aplica tema guardado (si existe)
  applySavedTheme();
});

// ===============================
// Tema persistente (todas las páginas)
// ===============================
function applySavedTheme(){
  try{
    const saved = JSON.parse(localStorage.getItem("soluna-theme"));
    if(!saved) return;
    const root = document.documentElement;
    for(const [k,v] of Object.entries(saved)){
      root.style.setProperty(k, v);
    }
  }catch(e){}
}

// ===============================
// Configuración (solo en config.html)
// ===============================
function bindConfigPage(){
  const colorBrand = document.getElementById("colorBrand");
  const colorAccent = document.getElementById("colorAccent");
  const colorBg = document.getElementById("colorBg");
  const fontSel = document.getElementById("fontSel");
  const baseSize = document.getElementById("baseSize");
  const sizeVal = document.getElementById("sizeVal");
  const resetBtn = document.getElementById("resetTheme");

  if(!colorBrand) return; // no estamos en config.html

  const root = document.documentElement;

  const update = () => {
    const theme = {
      "--brand": colorBrand.value,
      "--accent": colorAccent.value,
      "--bg": colorBg.value,
      "--font-family": fontSel.value,
      "--base-size": baseSize.value + "px",
    };
    for(const [k,v] of Object.entries(theme)){
      root.style.setProperty(k, v);
    }
    localStorage.setItem("soluna-theme", JSON.stringify(theme));
    sizeVal.textContent = baseSize.value + "px";
    document.getElementById("previewText").style.fontFamily = fontSel.value;
  };

  [colorBrand, colorAccent, colorBg, fontSel, baseSize].forEach(el=>{
    el.addEventListener("input", update);
    el.addEventListener("change", update);
  });

  if(resetBtn){
    resetBtn.addEventListener("click", () => {
      localStorage.removeItem("soluna-theme");
      window.location.reload();
    });
  }

  // init label
  sizeVal.textContent = baseSize.value + "px";
}

// ===============================
// Calculadora científica (solo calculadora.html)
// ===============================
function bindCalculator(){
  const display = document.getElementById("display");
  if(!display) return;

  let radians = true;

  function insert(val){ display.value += val; }
  function clearAll(){ display.value = ""; }
  function del(){ display.value = display.value.slice(0,-1); }
  function toggleSign(){
    if(!display.value) return;
    if(display.value.startsWith("-")) display.value = display.value.slice(1);
    else display.value = "-" + display.value;
  }
  function toRad(x){ return radians ? x : (x * Math.PI / 180); }

  function evalSci(){
    try{
      let exp = display.value;

      // Reemplazos seguros: ^, funciones, constantes
      exp = exp.replace(/π/g, "Math.PI").replace(/e\b/g, "Math.E");
      exp = exp.replace(/\^/g, "**");

      // Funciones
      exp = exp.replace(/sin\(/g, "Math.sin(");
      exp = exp.replace(/cos\(/g, "Math.cos(");
      exp = exp.replace(/tan\(/g, "Math.tan(");
      exp = exp.replace(/asin\(/g, "Math.asin(");
      exp = exp.replace(/acos\(/g, "Math.acos(");
      exp = exp.replace(/atan\(/g, "Math.atan(");
      exp = exp.replace(/sqrt\(/g, "Math.sqrt(");
      exp = exp.replace(/ln\(/g, "Math.log(");
      exp = exp.replace(/log\(/g, "Math.log10(");

      // Inyectar conversión a radianes para sin/cos/tan si está en grados
      if(!radians){
        exp = exp.replace(/Math\.sin\(([^)]+)\)/g, "Math.sin(($1)*Math.PI/180)");
        exp = exp.replace(/Math\.cos\(([^)]+)\)/g, "Math.cos(($1)*Math.PI/180)");
        exp = exp.replace(/Math\.tan\(([^)]+)\)/g, "Math.tan(($1)*Math.PI/180)");
      }

      // Multiplicación implícita entre número y paréntesis: 2(3) -> 2*(3)
      exp = exp.replace(/(\d)\s*\(/g, "$1*(");

      const result = Function(`"use strict"; return (${exp})`)();
      display.value = (Number.isFinite(result) ? result : "Error");
    }catch(e){
      display.value = "Error";
    }
  }

  // Botonera
  document.querySelectorAll("[data-insert]").forEach(b=>{
    b.addEventListener("click", ()=> insert(b.getAttribute("data-insert")));
  });
  document.getElementById("clear")?.addEventListener("click", clearAll);
  document.getElementById("del")?.addEventListener("click", del);
  document.getElementById("sign")?.addEventListener("click", toggleSign);
  document.getElementById("eq")?.addEventListener("click", evalSci);
  document.getElementById("raddeg")?.addEventListener("change", (e)=>{
    radians = (e.target.value === "rad");
  });
}

// ===============================
// Juego (solo juego.html)
// ===============================
function bindGame(){
  const board = document.getElementById("board");
  if(!board) return;

  const startBtn = document.getElementById("startGame");
  const stopBtn = document.getElementById("stopGame");
  const scoreEl = document.getElementById("score");
  const timeEl = document.getElementById("time");

  const holes = Array.from(document.querySelectorAll(".hole"));
  const images = [
    "vela navidad.jpeg",
    "vela angel.jpeg",
    "vela virgen.jpeg",
    "Jabones exfoliantes.jpeg",
    "Aloe Vera.jpeg",
    "Arroz y Avena.jpeg",
    "bandeja yeso.jpeg"
  ];

  let timer = null;
  let ticker = null;
  let time = 30;
  let score = 0;
  let activeIndex = -1;

  function pickRandomHole(){
    if(activeIndex >= 0){
      holes[activeIndex].querySelector(".product").style.display = "none";
    }
    const idx = Math.floor(Math.random() * holes.length);
    activeIndex = idx;
    const prod = holes[idx].querySelector(".product");
    const img = prod.querySelector("img");
    img.src = images[Math.floor(Math.random()*images.length)];
    prod.style.display = "flex";
  }

  function start(){
    // reiniciar
    holes.forEach(h => h.querySelector(".product").style.display="none");
    score = 0; time = 30; scoreEl.textContent = score; timeEl.textContent = time;
    startBtn.disabled = true; stopBtn.disabled = false;

    // aparece producto cada 900ms
    timer = setInterval(pickRandomHole, 900);
    ticker = setInterval(()=>{
      time--;
      timeEl.textContent = time;
      if(time <= 0) stop();
    }, 1000);
  }

  function stop(){
    clearInterval(timer); clearInterval(ticker);
    timer = null; ticker = null;
    startBtn.disabled = false; stopBtn.disabled = true;
    if(activeIndex >= 0){
      holes[activeIndex].querySelector(".product").style.display = "none";
      activeIndex = -1;
    }
    alert("Juego terminado. Puntos: " + score);
  }

  // Click para sumar puntos
  holes.forEach((h, i)=>{
    h.addEventListener("click", ()=>{
      if(i === activeIndex){
        score += 1;
        scoreEl.textContent = score;
        // ocultar inmediato para que no puntúe múltiples veces
        h.querySelector(".product").style.display = "none";
        activeIndex = -1;
      }
    });
  });

  startBtn.addEventListener("click", start);
  stopBtn.addEventListener("click", stop);
}
