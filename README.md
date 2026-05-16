# EduHub 🎓

EduHub is a comprehensive educational platform built with **Next.js 14**, designed to connect students and professionals with curated educational content, study programs, jobs, and career opportunities.

## 🚀 Key Features

- **Content Hub**: Browse curated articles across multiple categories (Tech, Science, Business, etc.).
- **Opportunity Portal**: Search for Jobs, Study Programs, and other educational opportunities.
- **AI-Powered Search**: Semantic search and similar post recommendations using Google Gemini AI (PostgreSQL mode).
- **Admin Dashboard**: Full CRUD management for posts, jobs, categories, and users.
- **User Features**: Favorites, pins, community interaction, and personalized profiles.
- **Multi-Auth**: Secure authentication via Google, GitHub, or Magic Links (NextAuth).
- **Premium Design**: Modern, responsive UI with glassmorphism, smooth transitions, and dark mode support.

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Radix UI](https://www.radix-ui.com/)
- **Database**: [Prisma](https://www.prisma.io/) (PostgreSQL by default, SQLite supported for local dev)
- **AI**: [Google Gemini AI](https://ai.google.dev/) (Embeddings & Content Analysis)
- **Auth**: [NextAuth.js](https://next-auth.js.org/)
- **Uploads**: [UploadThing](https://uploadthing.com/)
- **Emails**: [Resend](https://resend.com/)

## 📦 Getting Started (Local Development)

### 1. Prerequisites
- Node.js 18+ 
- npm or yarn

### 2. Quick Run (SQLite Mode)
To get the project running immediately without setting up a PostgreSQL database:
```bash
# Install dependencies
npm install

# Copy env template
cp .env.example .env.local

# Initialize local SQLite DB
npx prisma db push
npx prisma db seed

# Start the server
npm run dev
```

### 3. Full Setup (PostgreSQL + External Services)
For full features (AI search, Uploads, Auth), refer to the [SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md).

## 📂 Project Structure

- `src/app`: Next.js App Router (Routes & Layouts)
- `src/components`: UI components (UI primitives, blog, admin, etc.)
- `src/lib`: Utilities, constants, and shared logic (Prisma, Gemini, etc.)
- `src/hooks`: Custom React hooks
- `src/types`: TypeScript definitions
- `prisma/`: Database schema and seed scripts
- `public/`: Static assets

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
