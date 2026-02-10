# GitTree

A branch-based task and collaboration platform with a visual repository explorer. Built with React, TypeScript, Tailwind CSS, and Supabase.

![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-4-blue)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20DB-green)

## Features

- **Authentication** — Email/password login and signup via Supabase Auth
- **Branch Management** — Create, archive, and manage branches with descriptions
- **Task System** — Per-branch tasks with status tracking (todo → in progress → done)
- **Git Tree Viewer** — Interactive, collapsible file tree explorer
- **Dark Mode** — System-aware theme with manual toggle and persistence
- **Demo Mode** — Runs without Supabase for quick exploration

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript |
| Styling | Tailwind CSS 4 |
| Routing | React Router 7 |
| Backend | Supabase (Auth + PostgreSQL) |
| Icons | Lucide React |
| Build | Vite 7 |
| Hosting | Vercel |

## Project Structure

```
src/
├── components/
│   ├── branches/      # Branch list, card, create modal
│   ├── layout/        # Header, Sidebar, AppLayout
│   ├── tasks/         # Task list, card, create modal
│   ├── tree/          # File tree viewer
│   └── ui/            # Button, Badge, Modal
├── contexts/          # Auth and Theme providers
├── hooks/             # useBranches, useTasks
├── lib/               # Supabase client, mock data
├── pages/             # Dashboard, BranchDetail, Login, Signup, Tree
└── types/             # TypeScript type definitions
supabase/
└── schema.sql         # Full database schema with RLS
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- A [Supabase](https://supabase.com) account (free tier works)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/gittree.git
cd gittree
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor and run the contents of `supabase/schema.sql`
3. Copy your project URL and anon key from Settings → API

### 4. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 5. Start development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

> **Note:** The app works in demo mode without Supabase credentials, using mock data.

## Deploying to Vercel

### 1. Push to GitHub

```bash
git remote add origin https://github.com/your-username/gittree.git
git push -u origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com) and import your GitHub repository
2. Set the framework to **Vite**
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

### 3. Configure Supabase redirect URLs

In your Supabase dashboard under Authentication → URL Configuration, add your Vercel domain as an allowed redirect URL.

## Database Schema

The database uses four tables with Row Level Security:

- **profiles** — User data (auto-created on signup)
- **branches** — Feature/fix branches with name, description, status
- **tasks** — Per-branch tasks with status and assignment
- **branch_members** — Branch membership and roles

See [supabase/schema.sql](supabase/schema.sql) for the full schema.

## Git Branching Strategy

See [GIT_BRANCHING_STRATEGY.txt](GIT_BRANCHING_STRATEGY.txt) for the complete branching workflow.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m "feat: add my feature"`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

## License

MIT
