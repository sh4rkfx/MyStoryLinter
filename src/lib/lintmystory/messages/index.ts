import { de } from "./de";
import { en } from "./en";
import type { Lang } from "../types";
import type { Messages } from "./types";

export const MSG: Record<Lang, Messages> = { de, en };
export type { Messages };
