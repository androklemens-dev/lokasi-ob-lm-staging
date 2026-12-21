import "./globals.css";

export const metadata = {
  title: "Lokasi OB LM Staging",
  description: "Pencarian Sort Code, Nama Hub, Station, Staging Trip, Dock & Secondary"
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
