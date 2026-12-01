import React from 'react';
import type { Metadata } from 'next';
import { ContactBubbles } from '@/components/contact/ContactBubbles';

export const metadata: Metadata = {
  title: 'Contact | Zahrin',
  description: 'Contact Zahrin by email, LinkedIn, GitHub, YouTube or itch.io.',
};

export default function ContactPage() {
  return (
    // fill-main: fills the space between header and footer, so the bubbles sit in its middle.
    // -mb-10 cancels the footer's top margin, which would otherwise leave more space below than above.
    <div className="fill-main -mb-10 flex flex-col justify-center">
      <h1 className="sr-only">Contact</h1>
      {/* A plain block, so the bubble grid inside keeps its full width */}
      <div className="py-10">
        <ContactBubbles />
      </div>
    </div>
  );
}
