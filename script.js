"use strict";

// CONFIGURACIÓN Y DATOS INICIALES

const API_URL = "https://fakestoreapi.com/products";
const CLAVE_CARRITO = "distritoUrbanoCarrito";
const CLAVE_RESENAS = "distritoUrbanoResenas";

// Productos locales de respaldo por si falla la API o para completar el catálogo
const productosLocales = [
  {
    id: 101,
    title: "Pantalón Cargo Urbano",
    price: 32000,
    category: "pantalones",
    image: "https://images.unsplash.com/photo-1517438476312-10d79c077509?w=600",
    description: "Pantalón cargo de estilo urbano.",
  },
  {
    id: 102,
    title: "Jean Wide Leg",
    price: 35000,
    category: "pantalones",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600",
    description: "Jean de corte amplio.",
  },
  {
    id: 103,
    title: "Remera Oversize",
    price: 18000,
    category: "remeras",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
    description: "Remera oversize de algodón.",
  },
  {
    id: 104,
    title: "Remera Básica",
    price: 15000,
    category: "remeras",
    image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600",
    description: "Remera básica para todos los días.",
  },
  {
    id: 105,
    title: "Gorra Urbana",
    price: 12000,
    category: "accesorios",
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600",
    description: "Gorra de estilo urbano.",
  },
  {
    id: 106,
    title: "Mochila Street",
    price: 25000,
    category: "accesorios",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
    description: "Mochila urbana.",
  },
  {
    id: 107,
    title: "Campera Oversize",
    price: 48000,
    category: "camperas",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600",
    description: "Campera de estilo oversize.",
  },
  {
    id: 108,
    title: "Campera Denim",
    price: 42000,
    category: "camperas",
    image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=600",
    description: "Campera de jean.",
  },
];

// REFERENCIAS A ELEMENTOS DEL HTML

const listaProductos = document.getElementById("lista-productos");
const estadoProductos = document.getElementById("estado-productos");
const buscador = document.getElementById("buscador");
const filtros = document.getElementById("filtros-catalogo");

const contenidoCarrito = document.getElementById("contenido-carrito");
const contadorCarrito = document.getElementById("contador-carrito");
const subtotalElemento = document.getElementById("subtotal");
const totalElemento = document.getElementById("total-carrito");

const medioPagoSelect = document.getElementById("medio-pago");
const grupoCuotas = document.getElementById("grupo-cuotas");
const cantidadCuotasSelect = document.getElementById("cantidad-cuotas");
const detalleCuotaElemento = document.getElementById("detalle-cuota");

const btnVaciar = document.getElementById("btn-vaciar");
const btnComprar = document.getElementById("btn-comprar");
const mensajeCompra = document.getElementById("mensaje-compra");

const formularioResena = document.getElementById("formulario-reseña");
const nombreResenaInput = document.getElementById("nombre-reseña");
const estrellasResenaSelect = document.getElementById("estrellas-reseña");
const comentarioResenaInput = document.getElementById("comentario-reseña");
const listaResenasVertical = document.getElementById("lista-reseñas");

const formulario = document.getElementById("formulario-contacto");
const estadoFormulario = document.getElementById("estado-formulario");

const menuToggle = document.getElementById("menu-toggle");
const menuPrincipal = document.getElementById("menu-principal");

// ESTADO DE LA TIENDA Y LOCALSTORAGE

let productos = [];
let categoriaActual = "todos";
let textoBusqueda = "";
let carrito = leerStorage(CLAVE_CARRITO, []);
let resenasGuardadas = leerStorage(CLAVE_RESENAS, []);

// Lee datos guardados en el navegador
function leerStorage(clave, valorInicial) {
  try {
    const guardado = localStorage.getItem(clave);
    return guardado ? JSON.parse(guardado) : valorInicial;
  } catch (error) {
    console.error("Error al leer almacenamiento:", error);
    return valorInicial;
  }
}

// Guarda datos en el navegador para no perder información al recargar
function guardarStorage(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (error) {
    console.error("No se pudo guardar la información:", error);
  }
}

// FORMATO DE MONEDA (PESOS ARGENTINOS)

function formatoPrecio(precio) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(precio);
}

// CARGA DE PRODUCTOS (API + LOCALES)

async function cargarProductos() {
  estadoProductos.textContent = "Cargando productos...";

  try {
    const respuesta = await fetch(API_URL, {
      signal: AbortSignal.timeout(7000),
    });

    if (!respuesta.ok) {
      throw new Error("No se pudo consultar la API.");
    }

    const datos = await respuesta.json();

    if (!Array.isArray(datos) || datos.length === 0) {
      throw new Error("La API no devolvió productos.");
    }

    // Filtra productos electrónicos y adapta categorías a la tienda
    const productosAPI = datos
      .filter(
        (producto) => !producto.category.toLowerCase().includes("electronics"),
      )
      .map((producto) => ({
        id: producto.id + 1000,
        title: producto.title,
        price: Math.round(Number(producto.price) * 1000),
        category: convertirCategoria(producto.category),
        image: producto.image,
        description: producto.description || "",
      }));

    productos = [...productosLocales, ...productosAPI];
    estadoProductos.textContent = "Productos cargados correctamente.";
  } catch (error) {
    console.warn("Se utilizará el catálogo local:", error);
    productos = [...productosLocales];
    estadoProductos.textContent =
      "Mostrando catálogo disponible. No se pudo conectar con la API.";
  }

  mostrarProductos();
}

function convertirCategoria(categoria) {
  const texto = categoria.toLowerCase();

  if (texto.includes("jewel")) return "accesorios";
  if (texto.includes("women")) return "remeras";
  if (texto.includes("men")) return "camperas";

  return "accesorios";
}

// MOSTRAR PRODUCTOS EN EL CATÁLOGO

function mostrarProductos() {
  listaProductos.innerHTML = "";

  // Filtra por categoría y por lo escrito en el buscador
  let resultado = productos.filter((producto) => {
    const coincideCategoria =
      categoriaActual === "todos" || producto.category === categoriaActual;

    const coincideBusqueda = producto.title
      .toLowerCase()
      .includes(textoBusqueda);

    return coincideCategoria && coincideBusqueda;
  });

  // Si está en "Destacados" sin buscar nada, muestra solo 4 productos
  if (categoriaActual === "todos" && textoBusqueda === "") {
    const categoriasBase = ["pantalones", "remeras", "accesorios", "camperas"];
    const destacados = categoriasBase
      .map((cat) => resultado.find((p) => p.category === cat))
      .filter(Boolean);

    resultado = destacados.length > 0 ? destacados : resultado.slice(0, 4);
  }

  if (resultado.length === 0) {
    listaProductos.innerHTML =
      '<p class="estado-mensaje">No se encontraron productos.</p>';
    return;
  }

  // Crea una tarjeta por cada producto encontrado
  resultado.forEach((producto) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "producto-card";

    const imagen = document.createElement("img");
    imagen.src = producto.image;
    imagen.alt = producto.title;
    imagen.loading = "lazy";
    imagen.onerror = () => {
      imagen.src = "https://placehold.co/400x400?text=Producto";
    };

    const info = document.createElement("div");
    info.className = "producto-info";

    const categoria = document.createElement("p");
    categoria.className = "categoria";
    categoria.textContent = producto.category;

    const titulo = document.createElement("h3");
    titulo.textContent = producto.title;

    const precio = document.createElement("p");
    precio.className = "precio";
    precio.textContent = formatoPrecio(producto.price);

    // Contenedor para elegir talle y cantidad
    const opciones = document.createElement("div");
    opciones.className = "opciones-producto";

    // Selector de talle
    const grupoTalle = document.createElement("div");
    grupoTalle.className = "opcion-grupo";

    const labelTalle = document.createElement("label");
    labelTalle.setAttribute("for", `talle-${producto.id}`);
    labelTalle.textContent = "Talle";

    const selectTalle = document.createElement("select");
    selectTalle.id = `talle-${producto.id}`;
    selectTalle.className = "select-talle";

    const tallesDisponibles =
      producto.category === "accesorios" ? ["Único"] : ["S", "M", "L", "XL"];

    tallesDisponibles.forEach((t) => {
      const option = document.createElement("option");
      option.value = t;
      option.textContent = t;
      if (t === "M") option.selected = true;
      selectTalle.appendChild(option);
    });

    grupoTalle.append(labelTalle, selectTalle);

    // Campo numérico de cantidad
    const grupoCantidad = document.createElement("div");
    grupoCantidad.className = "opcion-grupo";

    const labelCantidad = document.createElement("label");
    labelCantidad.setAttribute("for", `cantidad-${producto.id}`);
    labelCantidad.textContent = "Cantidad";

    const inputCantidad = document.createElement("input");
    inputCantidad.type = "number";
    inputCantidad.id = `cantidad-${producto.id}`;
    inputCantidad.className = "input-cantidad-card";
    inputCantidad.value = "1";
    inputCantidad.min = "1";
    inputCantidad.max = "20";

    grupoCantidad.append(labelCantidad, inputCantidad);
    opciones.append(grupoTalle, grupoCantidad);

    // Botón para mandar el producto al carrito
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn-principal";
    boton.textContent = "Agregar al carrito";
    boton.addEventListener("click", () => {
      const talleElegido = selectTalle.value;
      const cantidadElegida = Math.max(
        1,
        parseInt(inputCantidad.value, 10) || 1,
      );
      agregarAlCarrito(producto.id, talleElegido, cantidadElegida);
      inputCantidad.value = "1";
    });

    info.append(categoria, titulo, precio, opciones, boton);
    tarjeta.append(imagen, info);
    listaProductos.appendChild(tarjeta);
  });
}

// EVENTOS DE FILTRO Y BUSCADOR

filtros.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-filtro]");
  if (!boton) return;

  categoriaActual = boton.dataset.filtro;

  document.querySelectorAll(".btn-filtro").forEach((elemento) => {
    elemento.classList.remove("activo");
  });
  boton.classList.add("activo");

  mostrarProductos();
});

buscador.addEventListener("input", () => {
  textoBusqueda = buscador.value.trim().toLowerCase();
  mostrarProductos();
});

// CARRITO Y SIMULACIÓN DE PAGO

// Agrega un producto diferenciando por ID + talle
function agregarAlCarrito(id, talle = "M", cantidad = 1) {
  const producto = productos.find((item) => item.id === id);
  if (!producto) return;

  const claveItem = `${id}-${talle}`;
  const existente = carrito.find((item) => item.clave === claveItem);

  if (existente) {
    existente.cantidad += cantidad;
  } else {
    carrito.push({
      clave: claveItem,
      id: producto.id,
      title: producto.title,
      talle: talle,
      price: producto.price,
      image: producto.image,
      cantidad: cantidad,
    });
  }

  actualizarCarrito();
  mensajeCompra.textContent = `Agregado: ${producto.title} (Talle ${talle} · x${cantidad}).`;
}

// Dibuja el carrito, actualiza cantidades y calcula totales
function actualizarCarrito() {
  guardarStorage(CLAVE_CARRITO, carrito);
  contenidoCarrito.innerHTML = "";

  if (carrito.length === 0) {
    contenidoCarrito.innerHTML =
      '<p class="carrito-vacio">Tu carrito está vacío.</p>';
  }

  carrito.forEach((producto) => {
    const claveActual =
      producto.clave || `${producto.id}-${producto.talle || "Único"}`;
    const talleActual = producto.talle || "Único";

    const fila = document.createElement("article");
    fila.className = "item-carrito";

    const infoProducto = document.createElement("div");

    const nombre = document.createElement("h3");
    nombre.textContent = producto.title;

    const detalleTalle = document.createElement("p");
    detalleTalle.className = "carrito-detalle-talle";
    detalleTalle.textContent = `Talle: ${talleActual}`;

    infoProducto.append(nombre, detalleTalle);

    const precio = document.createElement("p");
    precio.textContent = formatoPrecio(producto.price * producto.cantidad);

    // Botones + y − para modificar cantidad en el carrito
    const controles = document.createElement("div");
    controles.className = "controles-cantidad";

    const menos = document.createElement("button");
    menos.type = "button";
    menos.textContent = "−";
    menos.setAttribute("aria-label", "Restar una unidad");
    menos.addEventListener("click", () => cambiarCantidad(claveActual, -1));

    const cantidad = document.createElement("span");
    cantidad.textContent = producto.cantidad;

    const mas = document.createElement("button");
    mas.type = "button";
    mas.textContent = "+";
    mas.setAttribute("aria-label", "Agregar una unidad");
    mas.addEventListener("click", () => cambiarCantidad(claveActual, 1));

    const eliminar = document.createElement("button");
    eliminar.type = "button";
    eliminar.className = "eliminar-producto";
    eliminar.textContent = "Eliminar";
    eliminar.addEventListener("click", () => eliminarProducto(claveActual));

    controles.append(menos, cantidad, mas);
    fila.append(infoProducto, precio, controles, eliminar);
    contenidoCarrito.appendChild(fila);
  });

  const cantidadTotal = carrito.reduce(
    (acumulado, producto) => acumulado + producto.cantidad,
    0,
  );
  const total = calcularTotal();

  contadorCarrito.textContent = cantidadTotal;
  subtotalElemento.textContent = formatoPrecio(total);
  totalElemento.textContent = formatoPrecio(total);

  actualizarSimulacionPago(total);

  btnComprar.disabled = carrito.length === 0;
  btnVaciar.disabled = carrito.length === 0;
}

function calcularTotal() {
  return carrito.reduce(
    (acumulado, producto) => acumulado + producto.price * producto.cantidad,
    0,
  );
}

// Muestra u oculta cuotas y calcula el valor de cada cuota
function actualizarSimulacionPago(total) {
  const medio = medioPagoSelect.value;
  const usaCuotas = medio === "Tarjeta" || medio === "Mercado Pago";

  grupoCuotas.style.display = usaCuotas ? "flex" : "none";

  if (total <= 0) {
    detalleCuotaElemento.textContent = "";
    return;
  }

  if (!usaCuotas) {
    detalleCuotaElemento.textContent = `Pago en ${medio}: ${formatoPrecio(total)}`;
    return;
  }

  const cuotas = parseInt(cantidadCuotasSelect.value, 10) || 1;
  const valorCuota = Math.ceil(total / cuotas);

  detalleCuotaElemento.textContent =
    cuotas === 1
      ? `Pagás con ${medio} en 1 pago de ${formatoPrecio(total)}`
      : `Pagás con ${medio} en ${cuotas} cuotas de ${formatoPrecio(valorCuota)}`;
}

medioPagoSelect.addEventListener("change", () =>
  actualizarSimulacionPago(calcularTotal()),
);
cantidadCuotasSelect.addEventListener("change", () =>
  actualizarSimulacionPago(calcularTotal()),
);

function cambiarCantidad(claveItem, cambio) {
  const producto = carrito.find(
    (item) =>
      (item.clave || `${item.id}-${item.talle || "Único"}`) === claveItem,
  );
  if (!producto) return;

  producto.cantidad += cambio;

  if (producto.cantidad <= 0) {
    eliminarProducto(claveItem);
    return;
  }

  actualizarCarrito();
}

function eliminarProducto(claveItem) {
  carrito = carrito.filter(
    (producto) =>
      (producto.clave || `${producto.id}-${producto.talle || "Único"}`) !==
      claveItem,
  );
  actualizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  actualizarCarrito();
  mensajeCompra.textContent = "Se vació el carrito.";
}

btnVaciar.addEventListener("click", vaciarCarrito);

// Simula la confirmación de la compra y limpia el carrito
btnComprar.addEventListener("click", () => {
  if (carrito.length === 0) {
    mensajeCompra.textContent = "Agregá productos antes de comprar.";
    return;
  }

  const medioPago = medioPagoSelect.value;
  const cuotas =
    medioPago === "Tarjeta" || medioPago === "Mercado Pago"
      ? parseInt(cantidadCuotasSelect.value, 10) || 1
      : 1;

  const detallePago =
    medioPago === "Efectivo"
      ? "Efectivo"
      : `${medioPago} (${cuotas} ${cuotas === 1 ? "cuota" : "cuotas"})`;

  vaciarCarrito();
  mensajeCompra.textContent = `¡Compra simulada con ${detallePago}! Gracias por elegir Distrito Urbano.`;
});

// COMENTARIOS EN RESEÑAS (UNO DEBAJO DEL OTRO)

function formatearEstrellas(cantidad) {
  const nivel = Math.min(5, Math.max(1, parseInt(cantidad, 10) || 5));
  return "★".repeat(nivel) + "☆".repeat(5 - nivel);
}

// Dibuja todos los comentarios guardados en orden vertical
function mostrarResenasGuardadas() {
  if (!listaResenasVertical) return;
  listaResenasVertical.innerHTML = "";

  resenasGuardadas.forEach((resena) => {
    const item = document.createElement("article");
    item.className = "comentario-item";

    const cabecera = document.createElement("div");
    cabecera.className = "comentario-cabecera";

    const autor = document.createElement("h4");
    autor.textContent = resena.nombre;

    const estrellas = document.createElement("span");
    estrellas.className = "estrellas";
    estrellas.textContent = formatearEstrellas(resena.estrellas);

    cabecera.append(autor, estrellas);

    const texto = document.createElement("p");
    texto.className = "comentario-texto";
    texto.textContent = `"${resena.comentario}"`;

    item.append(cabecera, texto);
    listaResenasVertical.appendChild(item);
  });
}

if (formularioResena) {
  formularioResena.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!formularioResena.reportValidity()) return;

    const nuevaResena = {
      nombre: nombreResenaInput.value.trim(),
      estrellas: parseInt(estrellasResenaSelect.value, 10),
      comentario: comentarioResenaInput.value.trim(),
    };

    resenasGuardadas.unshift(nuevaResena);
    guardarStorage(CLAVE_RESENAS, resenasGuardadas);
    mostrarResenasGuardadas();

    formularioResena.reset();
  });
}

// ENVÍO DEL FORMULARIO DE CONTACTO

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  if (!formulario.reportValidity()) return;

  const destino = formulario.getAttribute("action");

  if (destino.includes("TU_ID")) {
    estadoFormulario.textContent =
      "Configurá tu identificador de Formspree para recibir mensajes.";
    return;
  }

  const boton = formulario.querySelector('button[type="submit"]');
  boton.disabled = true;
  boton.textContent = "Enviando...";

  try {
    const respuesta = await fetch(destino, {
      method: "POST",
      body: new FormData(formulario),
      headers: {
        Accept: "application/json",
      },
    });

    if (!respuesta.ok) {
      throw new Error("No se pudo enviar el mensaje.");
    }

    estadoFormulario.textContent = "¡Mensaje enviado correctamente!";
    formulario.reset();
  } catch (error) {
    console.error(error);
    estadoFormulario.textContent =
      "No se pudo enviar el mensaje. Intentá nuevamente.";
  } finally {
    boton.disabled = false;
    boton.textContent = "Enviar mensaje";
  }
});

// MENÚ DESPLEGABLE EN CELULARES

menuToggle.addEventListener("click", () => {
  const abierto = menuPrincipal.classList.toggle("abierto");

  menuToggle.setAttribute("aria-expanded", String(abierto));
  menuToggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
});

menuPrincipal.querySelectorAll("a").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    menuPrincipal.classList.remove("abierto");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
  });
});

// INICIO DE LA APLICACIÓN

actualizarCarrito();
mostrarResenasGuardadas();
cargarProductos();
