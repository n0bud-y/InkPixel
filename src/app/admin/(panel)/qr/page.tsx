import type { Metadata } from "next";
import { QrGenerator } from "@/components/admin/QrCode";
import { Card, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/session";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "QR codes" };

export default async function QrPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader
        eyebrow="QR codes"
        title="QR code generator"
        text="Make a QR code for any link or text and download it. For a client's form link, use the QR button next to it on the Form links page."
      />
      <Card>
        <QrGenerator
          presets={[
            { label: "Dog show page", value: "/events/all-breed-cacib-dog-show-karachi-2026" },
            { label: "Events page", value: "/events" },
            { label: "WhatsApp us", value: `https://wa.me/${siteConfig.phone.tel.replace(/\D/g, "")}` },
            { label: "Website", value: siteConfig.url },
          ]}
        />
      </Card>
    </>
  );
}
