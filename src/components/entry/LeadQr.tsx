"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { useSiteBase } from "@/components/admin/client";

// A lead's QR code (4 Dec 2026): it opens the lead in the dashboard (/admin/leads/<id>), which
// needs an admin login, so the client sees only the sign-in page. Shown on the client's pass and
// on the lead page, for staff to scan at the entry desk.
export function LeadQr({ leadId, className = "" }: { leadId: string; className?: string }) {
  const base = useSiteBase();
  const [svg, setSvg] = useState("");

  useEffect(() => {
    if (!base) return;
    let current = true;
    QRCode.toString(`${base}/admin/leads/${encodeURIComponent(leadId)}`, {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#151936", light: "#ffffff" },
    })
      .then((result) => current && setSvg(result))
      .catch(() => current && setSvg(""));
    return () => {
      current = false;
    };
  }, [base, leadId]);

  return (
    <div role="img" aria-label="QR code for this entry" className={`grid place-items-center rounded-xl bg-white p-1.5 ${className}`}>
      {/* The SVG is made by the qrcode package (no markup from user input). */}
      {svg && <div className="size-full [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />}
    </div>
  );
}
