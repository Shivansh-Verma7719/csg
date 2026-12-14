import "./tokens.css";
import "./app.css";

export const metadata = {
  title: {
    default: "Samara Capital - Client Solutions Group",
    template: "%s | Samara Capital - Client Solutions Group",
  },
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.png" },
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
