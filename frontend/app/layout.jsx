// frontend/app/layout.jsx
import AuthProvider from '@/components/AuthProvider';
import '@/styles/globals.css'; // Your Tailwind CSS styles path
import { Analytics } from '@vercel/analytics/next';

export const metadata = {
  title: 'DMwise | Meta Automation Hub',
  description: 'Scale your Instagram outbound marketing.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="bg-[#0A0A0A]">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}