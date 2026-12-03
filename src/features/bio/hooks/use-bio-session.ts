import { useEffect, useState, useSyncExternalStore } from "react";

import type { Generator } from "../model/types";
import { BioSession, type Snapshot } from "../session";

export function useBioSession(generator: Generator) {
  const [session] = useState(() => new BioSession(generator));
  useEffect(() => () => session.dispose(), [session]);
  return session;
}

/** `select` must return something stable between updates: a part of the snapshot, or a primitive. */
export function useSnapshot<T>(session: BioSession, select: (snapshot: Snapshot) => T): T {
  const read = () => select(session.getSnapshot());
  return useSyncExternalStore(session.subscribe, read, read);
}
