import {
  BookIcon,
  CogIcon,
  CommentIcon,
  EnvelopeIcon,
  HeartIcon,
  HelpCircleIcon,
  HomeIcon,
  ImagesIcon,
  PlayIcon,
  SunIcon,
  UsersIcon,
} from "@sanity/icons";
import type { ComponentType } from "react";
import { defineArrayMember, defineField, defineType, type FieldDefinition } from "sanity";
import { fixedList, paragraphs, photo } from "./helpers";

// One singleton document per section of the page, in the order they appear on
// the site. Text and photo for a section live together. The structure mirrors
// what scripts/sync-content.mjs turns into src/content/*.json.

const section = (config: {
  name: string;
  title: string;
  icon: ComponentType;
  fields: FieldDefinition[];
}) => defineType({ type: "document", ...config });

const headline = (hint?: string) =>
  defineField({ name: "headline", title: "Título", description: hint, type: "string" });

export const sectionHero = section({
  name: "sectionHero",
  title: "1 · Inicio (portada)",
  icon: HomeIcon,
  fields: [
    headline("El título grande que aparece sobre las fotos al abrir la página."),
    defineField({
      name: "body",
      title: "Texto bajo el título",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "photos",
      title: "Carrusel de fotos",
      description:
        "Las fotos pasan solas en este orden. Arrastra una foto para cambiarla de lugar, usa “Agregar” para sumar otra o el menú de cada foto para quitarla. La primera foto abre la página y es la que se ve al compartir el enlace. Mínimo 3 fotos.",
      type: "array",
      options: { layout: "grid" },
      of: [defineArrayMember({ type: "sitePhoto" })],
      validation: (rule) => rule.required().min(3).max(24),
    }),
  ],
});

export const sectionLife = section({
  name: "sectionLife",
  title: "2 · Life",
  icon: SunIcon,
  fields: [
    headline(),
    paragraphs(),
    photo("Foto de la sección", "Foto vertical, junto al texto."),
  ],
});

export const sectionWhy = section({
  name: "sectionWhy",
  title: "3 · Why",
  icon: HeartIcon,
  fields: [
    headline(),
    paragraphs(),
    photo("Foto de la sección", "Foto vertical, junto al texto."),
  ],
});

export const sectionDocumentary = section({
  name: "sectionDocumentary",
  title: "4 · Documental",
  icon: PlayIcon,
  fields: [
    defineField({
      name: "kicker",
      title: "Frase corta sobre el título",
      type: "string",
    }),
    headline(),
    paragraphs(),
    defineField({
      name: "cta",
      title: "Texto del botón",
      description: "El texto que aparece al pasar el cursor sobre la imagen.",
      type: "string",
    }),
    photo(
      "Imagen del documental",
      "Foto horizontal sobre la que se pulsa para ver el video.",
    ),
    defineField({
      name: "youtubeId",
      title: "Video de YouTube",
      description:
        "Solo el código del video, que es lo último de la dirección. Ejemplo: en youtu.be/vTZWqZ33XfE el código es vTZWqZ33XfE.",
      type: "string",
    }),
  ],
});

export const sectionEveryday = section({
  name: "sectionEveryday",
  title: "5 · Everyday",
  icon: ImagesIcon,
  fields: [
    headline(),
    defineField({
      name: "cards",
      title: "Las 6 tarjetas",
      description:
        "Son seis tarjetas fijas: puedes cambiar el texto y la foto de cada una, pero no agregar ni quitar tarjetas.",
      type: "array",
      ...fixedList(6),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", title: "Título", type: "string" }),
            defineField({ name: "body", title: "Texto", type: "text", rows: 4 }),
            photo("Foto de la tarjeta", "Foto de esta tarjeta."),
          ],
          preview: { select: { title: "title", media: "photo.image" } },
        }),
      ],
    }),
  ],
});

export const sectionPathways = section({
  name: "sectionPathways",
  title: "6 · Pathways",
  icon: CommentIcon,
  fields: [
    headline(),
    defineField({
      name: "items",
      title: "Los 3 caminos",
      description:
        "Son tres pestañas fijas: puedes cambiar el texto y la foto de cada una, pero no agregar ni quitar caminos.",
      type: "array",
      ...fixedList(3),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", title: "Nombre del camino", type: "string" }),
            paragraphs(),
            photo("Foto del camino", "Foto de este camino."),
          ],
          preview: { select: { title: "title", media: "photo.image" } },
        }),
      ],
    }),
    defineField({
      name: "plantMedicine",
      title: "Nota sobre plantas medicinales",
      type: "object",
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({ name: "title", title: "Título", type: "string" }),
        defineField({ name: "body", title: "Texto", type: "text", rows: 4 }),
        photo("Foto de la nota", "Foto horizontal junto a la nota."),
      ],
    }),
  ],
});

export const sectionFaq = section({
  name: "sectionFaq",
  title: "7 · Preguntas frecuentes",
  icon: HelpCircleIcon,
  fields: [
    defineField({
      name: "items",
      title: "Preguntas y respuestas",
      description:
        "Puedes agregar, quitar y reordenar preguntas libremente. Aparecen en este orden en la página.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "question", title: "Pregunta", type: "string" }),
            defineField({ name: "answer", title: "Respuesta", type: "text", rows: 4 }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
  ],
});

export const sectionPeople = section({
  name: "sectionPeople",
  title: "8 · People",
  icon: UsersIcon,
  fields: [
    headline(),
    photo("Foto de Daniel y Andrea", "Foto vertical de las dos personas."),
    defineField({
      name: "profiles",
      title: "Las 2 personas",
      description: "Puedes editar nombre y biografía, no agregar ni quitar personas.",
      type: "array",
      ...fixedList(2),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "name", title: "Nombre", type: "string" }),
            defineField({ name: "bio", title: "Biografía", type: "text", rows: 8 }),
          ],
          preview: { select: { title: "name", subtitle: "bio" } },
        }),
      ],
    }),
  ],
});

export const sectionClosing = section({
  name: "sectionClosing",
  title: "9 · Cierre",
  icon: EnvelopeIcon,
  fields: [
    headline("La invitación final, al terminar la página."),
    defineField({ name: "body", title: "Texto", type: "text", rows: 3 }),
    defineField({ name: "cta", title: "Texto del botón", type: "string" }),
  ],
});

export const settingsSite = section({
  name: "settingsSite",
  title: "Datos del sitio y menú",
  icon: CogIcon,
  fields: [
    defineField({
      name: "name",
      title: "Nombre del sitio",
      type: "string",
    }),
    defineField({
      name: "title",
      title: "Título de la pestaña del navegador",
      description: "También es el título que muestra Google.",
      type: "string",
    }),
    defineField({
      name: "description",
      title: "Descripción para Google",
      description: "Aparece bajo el título en los resultados de búsqueda.",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "shortDescription",
      title: "Descripción corta",
      description: "Se usa al compartir el enlace en redes y mensajes.",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "nav",
      title: "Enlaces del menú",
      description:
        "Puedes cambiar el texto de cada enlace. Los enlaces llevan siempre a su sección y no se pueden mover.",
      type: "array",
      ...fixedList(6),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "label", title: "Texto del enlace", type: "string" }),
            defineField({ name: "href", type: "string", hidden: true }),
          ],
          preview: { select: { title: "label" } },
        }),
      ],
    }),
  ],
});

export const settingsPages = section({
  name: "settingsPages",
  title: "Otras páginas",
  icon: BookIcon,
  fields: [
    defineField({
      name: "documentaryTitle",
      title: "Página del video: título",
      type: "string",
    }),
    defineField({
      name: "documentaryBody",
      title: "Página del video: texto",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "conversationTitle",
      title: "Página de conversación: título",
      type: "string",
    }),
    defineField({
      name: "conversationBody",
      title: "Página de conversación: texto",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "back",
      title: "Botón para volver al sitio",
      type: "string",
    }),
  ],
});

export const sectionTypes = [
  sectionHero,
  sectionLife,
  sectionWhy,
  sectionDocumentary,
  sectionEveryday,
  sectionPathways,
  sectionFaq,
  sectionPeople,
  sectionClosing,
  settingsSite,
  settingsPages,
];
