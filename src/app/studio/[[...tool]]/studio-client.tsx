"use client";

import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

// Sanity needs React client APIs at load time, so the config is only evaluated
// in the browser. The page itself stays a server component.
export function StudioClient() {
  return <NextStudio config={config} />;
}
