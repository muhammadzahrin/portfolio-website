import React from 'react';
import type { Metadata } from 'next';
import { ContactBubbles } from '@/components/contact/ContactBubbles';

export const metadata: Metadata = {
  title: 'Contact | Zahrin',
  description: 'Contact Zahrin by email, LinkedIn, GitHub, YouTube or itch.io.',
};

export default function ContactPage() {
  return (
    // fill-main: fills the first screen below the header, so the bubbles sit in its middle
    <div className="fill-main flex flex-col justify-center">
      <h1 className="sr-only">Contact</h1>
      {/* A plain block, so the bubble grid inside keeps its full width */}
      <div className="py-10">
        <ContactBubbles />
      </div>
    </div>
  );
}
