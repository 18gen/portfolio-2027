import { createContext, use } from "react";

export const PanelActive = createContext(true);

/** False while the tab panel around the caller is not the selected one. Outside the tabs it is always true. */
export function usePanelActive(): boolean {
  return use(PanelActive);
}
