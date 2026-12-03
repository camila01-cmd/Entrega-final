# Distrito Urbano

Tienda online de indumentaria urbana desarrollada con HTML5, CSS3 y JavaScript.

## Funcionalidades

- **Catálogo de productos:** carga productos desde API con respaldo local (excluyendo electrónicos) y muestra 4 destacados en la vista inicial.
- **Búsqueda y filtros:** permite buscar por nombre y filtrar por categoría (_Pantalones_, _Remeras_, _Accesorios_, _Camperas_).
- **Selección de talle y cantidad:** cada producto permite elegir talle y cantidad antes de agregarlo al carrito.
- **Carrito y simulación de pago:** permite sumar o restar unidades, vaciar el carrito, simular el medio de pago (_Tarjeta_, _Mercado Pago_, _Efectivo_) y calcular cuotas (1, 3, 6 o 12).
- **Lookbook y reseñas:** incluye galería visual, opiniones de clientes y un formulario para publicar comentarios guardados en `localStorage`.
- **Contacto:** formulario conectado a Formspree para enviar consultas.

## Archivos del proyecto

- `index.html`: estructura de la página.
- `styles.css`: estilos, tema oscuro/dorado y diseño responsive.
- `script.js`: lógica del catálogo, carrito, cuotas, comentarios y formulario.
