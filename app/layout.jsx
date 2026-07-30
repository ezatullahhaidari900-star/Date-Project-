export const metadata = {
  title: "دعوت عاشقانه",
  description: "یک دعوت عاشقانه و خاص",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
