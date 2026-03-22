import "./globals.css";

export const metadata = {
  title: "CricBot — IPL 2026 Expert",
  description: "Your ultimate IPL 2026 cricket chatbot. Ask anything about teams, players, squads, and more.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
