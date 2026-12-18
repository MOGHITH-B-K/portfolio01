# Moghith B K — Portfolio & Admin Console

A modern React application showcasing Moghith B K's professional portfolio, built with TypeScript, Tailwind CSS, and real-time Supabase cloud synchronization.

## Features

- **Public Portfolio**:
  - **Hero**: Clean typographic header, dynamic typewriter role effect, status badges, stats counter, and profile avatar.
  - **About**: Bio narrative and interactive skill cloud tags.
  - **Experience & Education**: Timeline with role tags, locations, organizations, and degree cards.
  - **Projects**: Project showcase cards with live demo and repository links.
  - **Certificates**: Credential cards with issuer details, credential ID, and verification links.
  - **Contact**: Direct communication channels (email, phone, location) and social link pills.

- **Admin Management Console (`#admin`)**:
  - Secure passkey authentication gate.
  - **Profile Tab**: Edit name, title, bio, location, resume URL, animation switches, and upload avatar photos with instant client-side canvas compression.
  - **Experience Tab**: Add, edit, or delete work history entries.
  - **Education Tab**: Add, edit, or delete degree and university records.
  - **Projects Tab**: Manage featured projects, tech tags, links, and thumbnails.
  - **Certificates Tab**: Manage certifications, credential IDs, and proof links.
  - **Contact & Socials Tab**: Update contact channels and add/remove custom social media links.
  - **Database & Backup Tab**: Configure custom Supabase project credentials and export/import full JSON backups.

## Tech Stack

- **Framework**: React 19 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React + custom SVGs
- **Backend / Database**: Supabase (@supabase/supabase-js) with real-time listeners

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server on port 3000:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```
