import { HelpCircleIcon } from "@sanity/icons";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { HelpPane } from "./src/sanity/HelpPane";
import { dataset, projectId } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";
import {
  sectionClosing,
  sectionDocumentary,
  sectionEveryday,
  sectionFaq,
  sectionHero,
  sectionLife,
  sectionPathways,
  sectionPeople,
  sectionWhy,
  settingsPages,
  settingsSite,
} from "./src/sanity/schemaTypes/sections";

// Every section is a single document, so the Studio opens straight onto each
// one and does not offer "create new document".
const PAGE_SECTIONS = [
  sectionHero,
  sectionLife,
  sectionWhy,
  sectionDocumentary,
  sectionEveryday,
  sectionPathways,
  sectionFaq,
  sectionPeople,
  sectionClosing,
];
const SETTINGS = [settingsSite, settingsPages];
const SINGLETON_IDS: string[] = [...PAGE_SECTIONS, ...SETTINGS].map(({ name }) => name);

export default defineConfig({
  name: "hampi-sanctuary",
  title: "Hampi Sanctuary",
  projectId,
  dataset,
  basePath: "/studio",
  plugins: [
    structureTool({
      structure: (S) => {
        const single = (type: (typeof PAGE_SECTIONS)[number]) =>
          S.listItem()
            .id(type.name)
            .title(type.title as string)
            .icon(type.icon)
            .child(S.document().schemaType(type.name).documentId(type.name).title(type.title as string));

        return S.list()
          .title("Contenido")
          .items([
            S.listItem()
              .id("help")
              .title("Cómo usar este editor")
              .icon(HelpCircleIcon)
              .child(S.component(HelpPane).id("help").title("Cómo usar este editor")),
            S.divider(),
            ...PAGE_SECTIONS.map(single),
            S.divider(),
            ...SETTINGS.map(single),
          ]);
      },
    }),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_IDS.includes(schemaType)),
  },
  document: {
    // Each section must always exist, so it can be edited and published but
    // not deleted, duplicated or unpublished.
    actions: (actions, { schemaType }) =>
      SINGLETON_IDS.includes(schemaType)
        ? actions.filter(({ action }) => !["delete", "duplicate", "unpublish"].includes(action ?? ""))
        : actions,
  },
});
