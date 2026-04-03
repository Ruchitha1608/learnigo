import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shared Session - Generalized AI',
  description: 'View shared course session from Generalized AI Learning Platform',
  openGraph: {
    title: 'Generalized AI - AI-Powered Learning Platform',
    description: 'View shared course session from Generalized AI Learning Platform',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Generalized AI - AI-Powered Learning Platform',
    description: 'View shared course session from Generalized AI Learning Platform',
  },
};

export default function SharedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}