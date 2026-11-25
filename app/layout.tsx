import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Restore Health Services | COI Generator",
  description: "Generate a Restore Health Services certificate of insurance.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
