import { analyze } from "..";
import type { Finding, RuleId } from "../types";

export function findings(story: string, crit = ""): Finding[] {
  return analyze(story, crit).findings;
}

export function ofRule(story: string, crit: string, rule: RuleId): Finding[] {
  return findings(story, crit).filter((f) => f.rule === rule);
}

/** A story that passes every rule except the benefit question. */
export const GOOD_DE = "Als Sachbearbeiterin in der Buchhaltung möchte ich offene Rechnungen eines Kunden als PDF herunterladen, damit ich sie dem Kunden bei Rückfragen ohne Umweg weiterleiten kann.";
export const GOOD_CRIT_DE = "Gegeben ein Kunde mit 3 offenen Rechnungen, wenn ich den Download wähle, dann erhalte ich eine PDF-Datei mit genau diesen 3 Rechnungen.";
export const GOOD_EN = "As an accounts receivable clerk, I want to download a customer's open invoices as a PDF, so that I can forward them to the customer when they have questions.";
export const GOOD_CRIT_EN = "Given a customer with 3 open invoices, when I choose the download, then I receive one PDF file containing exactly these 3 invoices.";
