import { classLabel } from "@/lib/admin/entry-schema";
import { currentAdmin } from "@/lib/admin/session";
import { formatPassNo, read } from "@/lib/admin/store";

// /admin/leads/export: every lead as a CSV file (opens in Excel), for signed-in admins only.

const columns: [string, (row: Row) => string][] = [
  ["Pass no.", (row) => formatPassNo(row.passNo)],
  ["Submitted", (row) => row.createdAt],
  ["Entered", (row) => (row.enteredAt ? "Yes" : "No")],
  ["Entered at", (row) => row.enteredAt ?? ""],
  ["Entered by", (row) => row.enteredBy ?? ""],
  ["Link for", (row) => row.label],
  ["Owner", (row) => row.entry.candidate.ownerName],
  ["Mobile", (row) => row.entry.candidate.ownerMobile],
  ["Email", (row) => row.entry.candidate.email],
  ["Address", (row) => row.entry.candidate.address],
  ["Handler", (row) => row.entry.candidate.handlerName],
  ["Handler mobile", (row) => row.entry.candidate.handlerMobile],
  ["Dog name", (row) => row.entry.dog.dogName],
  ["Breed", (row) => row.entry.dog.breed],
  ["Gender", (row) => row.entry.dog.gender],
  ["DOB", (row) => row.entry.dog.dob],
  ["Class", (row) => classLabel(row.entry.dog.showClass)],
  ["Microchip/Tattoo", (row) => row.entry.dog.microchip],
  ["PK", (row) => row.entry.dog.pk],
  ["Sire", (row) => row.entry.dog.sire],
  ["Sire reg#", (row) => row.entry.dog.sireReg],
  ["Dam", (row) => row.entry.dog.dam],
  ["Dam reg#", (row) => row.entry.dog.damReg],
  ["Breeder", (row) => row.entry.dog.breeder],
];

type Row = Awaited<ReturnType<typeof read>>["leads"][number] & { label: string };

// Quoted, and a leading = + - @ neutralised so a spreadsheet doesn't run it as a formula.
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;

export async function GET() {
  if (!(await currentAdmin())) return new Response("Not signed in", { status: 401 });
  const { leads, links } = await read();
  const rows = leads.map((lead) => ({ ...lead, label: links.find((link) => link.id === lead.linkId)?.label ?? "" }));
  const csv = [columns.map(([name]) => cell(name)).join(","), ...rows.map((row) => columns.map(([, get]) => cell(get(row))).join(","))].join("\r\n");
  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dog-show-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
