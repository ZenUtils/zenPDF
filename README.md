ZenPDF

Minimal offline-first PDF tools for mobile.

ZenPDF is a lightweight privacy-focused PDF utility app built for people who are tired of bloated, scammy PDF apps filled with subscriptions, fake alerts, and aggressive ads.

Everything runs client-side.
Your files never leave your device.

---

Features

Merge PDFs

Combine multiple PDF files into a single document.

Image to PDF

Convert JPG, PNG, WebP, and other images into clean PDF documents.

Compress PDFs

Reduce PDF size with lightweight optimization and metadata cleanup.

Offline-First

ZenPDF works offline after installation as a PWA.

Native Mobile Feel

- Installable PWA
- Standalone app mode
- Native Android sharing
- Save directly to Downloads
- Mobile-first touch interactions

---

Philosophy

ZenPDF focuses on:

- simplicity
- speed
- privacy
- calm UX
- no unnecessary clutter

No accounts.
No cloud uploads.
No dark patterns.

Just PDF tools.

---

Tech Stack

- React
- TailwindCSS
- Vite
- Capacitor
- pdf-lib
- Framer Motion

---

Privacy

ZenPDF processes files entirely on-device whenever possible.

No uploaded documents.
No document tracking.
No file content collection.

Analytics (when enabled) are privacy-safe and event-based only.

---

Development

Install dependencies:

pnpm install

Run development server:

pnpm dev

Build production version:

pnpm build

---

Capacitor / Android

Sync Capacitor project:

pnpm --filter @workspace/zenpdf run cap:sync

Open Android project:

pnpm --filter @workspace/zenpdf run cap:android

Generate APK/AAB through Android Studio.

---

Analytics

Analytics are disabled by default.

ZenPDF includes a lightweight analytics abstraction supporting:

- Plausible
- Google Analytics 4

To enable analytics:

1. Configure values in "src/lib/config.ts"
2. Add the provider script tag to "index.html"

No file contents or personal document data are tracked.

---

Roadmap

Future Zenith tools may include:

- ZenScan
- ZenConvert
- ZenZip

---

License

MIT License

---

Built as part of the Zenith utility ecosystem.
