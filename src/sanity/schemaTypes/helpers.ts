import { type ArrayRule, defineArrayMember, defineField } from "sanity";

/** A block of text, one paragraph per entry. */
export const paragraphs = (description?: string) =>
  defineField({
    name: "paragraphs",
    title: "Párrafos",
    description:
      description ?? "Cada recuadro es un párrafo. Usa el botón de abajo para agregar otro.",
    type: "array",
    of: [defineArrayMember({ type: "text", rows: 4 })],
  });

/** A photo that has one fixed place in the layout. */
export const photo = (title: string, hint: string, name = "photo") =>
  defineField({
    name,
    title,
    description: hint,
    type: "sitePhoto",
    validation: (rule) => rule.required(),
  });

// Some lists are paired with a fixed photo or design by position, so their
// length and order are part of the layout. The text inside each item stays
// editable.
export const fixedList = (count: number) => ({
  options: {
    sortable: false,
    disableActions: ["add", "addBefore", "addAfter", "remove", "duplicate"] as (
      | "add"
      | "addBefore"
      | "addAfter"
      | "remove"
      | "duplicate"
    )[],
  },
  validation: (rule: ArrayRule<unknown[]>) => rule.length(count),
});
