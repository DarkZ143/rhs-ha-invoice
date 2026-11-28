import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Restore Health Services | Benefit Page Generator",
  description: "Generate a Restore Health Services member benefit page.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
