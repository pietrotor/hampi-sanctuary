import type { CSSProperties } from "react";

const page: CSSProperties = {
  padding: "2rem",
  maxWidth: "40rem",
  lineHeight: 1.6,
  color: "var(--card-fg-color)",
  fontSize: "0.95rem",
};
const heading: CSSProperties = { fontSize: "1.4rem", margin: "0 0 0.5rem" };
const subheading: CSSProperties = { fontSize: "1.05rem", margin: "1.75rem 0 0.5rem" };
const list: CSSProperties = { paddingLeft: "1.25rem", margin: 0 };

// A short orientation screen for the person who edits the site.
export function HelpPane() {
  return (
    <div style={page}>
      <h1 style={heading}>Cómo editar el sitio</h1>
      <p>
        El menú de la izquierda sigue el mismo orden que la página: de arriba hacia abajo, del 1
        al 9. Dentro de cada sección están juntos su texto y sus fotos.
      </p>

      <h2 style={subheading}>Para cambiar algo</h2>
      <ol style={list}>
        <li>Elige la sección en el menú de la izquierda.</li>
        <li>Cambia el texto o la foto que quieras.</li>
        <li>
          Pulsa el botón verde <strong>Publicar</strong>, abajo a la derecha.
        </li>
        <li>Espera uno o dos minutos y recarga la página: el cambio ya estará en línea.</li>
      </ol>

      <h2 style={subheading}>Para cambiar una foto</h2>
      <ol style={list}>
        <li>En la foto, pulsa el menú de los tres puntos y elige subir otra imagen.</li>
        <li>Arrastra el círculo de enfoque a la parte importante de la foto.</li>
        <li>Escribe en inglés una frase que describa lo que se ve.</li>
      </ol>

      <h2 style={subheading}>El carrusel de la portada</h2>
      <p>
        En <strong>1 · Inicio</strong> puedes agregar fotos, quitarlas y arrastrarlas para cambiar
        el orden. La primera foto es la que abre la página.
      </p>

      <h2 style={subheading}>Si te equivocas</h2>
      <p>
        Mientras no pulses <strong>Publicar</strong>, nada cambia en el sitio. Si ya publicaste, puedes
        volver a una versión anterior desde el reloj de la barra superior.
      </p>
    </div>
  );
}
