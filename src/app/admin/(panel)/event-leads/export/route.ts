import { currentAdmin } from "@/lib/admin/session";
import { listRegistrations } from "@/lib/registrations/store";

// /admin/event-leads/export: every event registration as a CSV file (opens in Excel and Google
// Sheets), for signed-in admins only.

type Row = Awaited<ReturnType<typeof listRegistrations>>[number];

/** "2026-12-29 21:51:00", in Pakistan time. */
const when = (iso: string) => new Date(iso).toLocaleString("sv-SE", { timeZone: "Asia/Karachi" });

const columns: [string, (row: Row) => string][] = [
  ["Reg. no.", (row) => row.ref],
  ["Date & time", (row) => when(row.time)],
  ["Name", (row) => row.name],
  ["Phone", (row) => row.phone],
  ["City", (row) => row.city],
  ["Email", (row) => row.email],
  ["Family members", (row) => String(row.people)],
  ["Came from", (row) => row.source],
  ["Event", (row) => row.event],
  ["In Google Sheet", (row) => (row.inSheet ? "Yes" : "No")],
  ["Entered at", (row) => (row.entered ? when(row.entered.time) : "")],
  ["Entered by", (row) => row.entered?.by ?? ""],
];

// Quoted, and a leading = + - @ neutralised so a spreadsheet doesn't run it as a formula.
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;

export async function GET() {
  if (!(await currentAdmin())) return new Response("Not signed in", { status: 401 });
  const rows = await listRegistrations();
  const csv = [columns.map(([name]) => cell(name)).join(","), ...rows.map((row) => columns.map(([, get]) => cell(get(row))).join(","))].join("\r\n");
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="event-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
