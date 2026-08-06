// hand-ported — replaces the inline <script> in build/index.html.
// Regenerating with scripts/to-nextjs.mjs will not overwrite this file.
'use client';

import { useState } from 'react';

const PANELS = [
  {
    key: 'mac',
    label: 'iPhone and Mac',
    body: 'With iPhone Mirroring, you can view your iPhone screen on your Mac and control it without picking up your phone. Continuity features also let you answer calls or messages right from your Mac. You can even copy images, video, or text from your iPhone and paste it all into a different app on your Mac. And with iCloud, you can access your files from either device.',
    image: '/assets/mac__e1itm725bz8m_large.jpg',
    alt: 'iPhone and MacBook side by side showing iPhone Mirroring.',
  },
  {
    key: 'watch',
    label: 'iPhone and Apple Watch',
    body: 'Misplaced your iPhone? The latest Apple Watch models can show you its approximate distance and direction. To set up a group photo on your iPhone, join the group and use Apple Watch as a viewfinder to snap the shot. And when you take a call on your Apple Watch, just tap your iPhone to continue the conversation there.',
    image: '/assets/watch__co62o3s4jn6u_large.jpg',
    alt: 'iPhone 17 capturing a group selfie next to an Apple Watch viewfinder.',
  },
  {
    key: 'airpods',
    label: 'iPhone and AirPods',
    body: 'Set up AirPods on iPhone with just a tap. You’ll love Adaptive Audio, which automatically tailors the noise control for you to provide the best listening experience across different environments and interactions throughout the day.',
    image: '/assets/airpods__bz9s5pwm8j6u_large.jpg',
    alt: 'iPhone 17 Pro with Apple Music open, next to AirPods.',
  },
];

export default function ImageAccordion() {
  const [open, setOpen] = useState(PANELS[0].key);

  return (
    <section className="section section-image-accordion background-alt">
      <div className="content">
        <div className="section-header">
          <h2 className="t-section-headline">Significant others.</h2>
        </div>
        <div className="image-accordion">
          <ul className="accordion-list">
            {PANELS.map((panel) => (
              <li className="accordion-item" key={panel.key}>
                <button
                  className="accordion-button"
                  aria-expanded={open === panel.key}
                  aria-controls={`tray-${panel.key}`}
                  onClick={() => setOpen(panel.key)}
                >
                  {panel.label}
                  <svg className="accordion-chevron" width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
                    <path d="M1 1l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
                <div className="accordion-tray" id={`tray-${panel.key}`} data-open={String(open === panel.key)}>
                  <div><p>{panel.body}</p></div>
                </div>
              </li>
            ))}
          </ul>
          <div className="accordion-media">
            {PANELS.map((panel) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={panel.key}
                data-key={panel.key}
                data-active={String(open === panel.key)}
                src={panel.image}
                alt={panel.alt}
                loading="lazy"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
