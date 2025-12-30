import "./globals.css";
import Navbar from "./components/Navbar";
import AskMentorBubble from "./components/AskMentorBubble";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
         <AskMentorBubble />
      </body>
    </html>
  );
}
