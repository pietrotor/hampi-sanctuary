import { defineField, defineType } from "sanity";

// One photograph on the site: the file, its description, and (hidden from
// editors) the hero camera drift that the original photos were tuned with.
export const sitePhoto = defineType({
  name: "sitePhoto",
  title: "Foto",
  type: "object",
  fields: [
    defineField({
      name: "image",
      title: "Imagen",
      type: "image",
      options: { hotspot: true },
      description:
        "Arrastra la foto aquí o pulsa para elegirla. Después marca el punto de enfoque: es la parte que siempre se verá cuando el diseño recorte la imagen.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "alt",
      title: "Descripción de la foto",
      type: "string",
      description:
        "Una frase que describa lo que se ve, en inglés (por ejemplo: “Two people sharing tea in the garden”). La leen los lectores de pantalla y la usa Google.",
      validation: (rule) => rule.required().min(8),
    }),
    defineField({
      name: "drift",
      title: "Movimiento de cámara",
      type: "object",
      hidden: true,
      fields: [
        defineField({ name: "x", type: "string" }),
        defineField({ name: "y", type: "string" }),
      ],
    }),
  ],
  preview: {
    select: { title: "alt", media: "image" },
    prepare: ({ title, media }) => ({ title: title ?? "Sin descripción", media }),
  },
});
