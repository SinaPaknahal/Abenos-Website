/**
 * Template component registry. Pair each entry in design/templates.ts with
 * its home composition here. Templates only own the landing page: the store
 * (catalogue + product pages + product card) is shared, see src/site and
 * styles/store.css.
 */
import type { ComponentType } from "react";
import { ImmersiveHome } from "./immersive/Home";
import { MinimalHome } from "./minimal/Home";
import { TechnicalHome } from "./technical/Home";
import { EditorialHome } from "./editorial/Home";

type TemplateImpl = { Home: ComponentType };

export const templateImpls: Record<string, TemplateImpl> = {
  immersive: { Home: ImmersiveHome },
  minimal: { Home: MinimalHome },
  technical: { Home: TechnicalHome },
  editorial: { Home: EditorialHome },
};

export const getTemplateImpl = (id: string) => templateImpls[id] ?? templateImpls.immersive;
