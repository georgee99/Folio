import "@fontsource-variable/inter";
import "../style.css";
export const metadata = { title: "Folio · PDF editor" };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
