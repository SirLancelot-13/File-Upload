# MiniDrive

MiniDrive is a stripped-down, self-hosted file storage application inspired by Google Drive. It focuses on authenticated file uploads and personal storage only. There is **no support for file or folder sharing**, public access, or collaboration features.

The project is built using the Express framework, PostgreSQL, Prisma ORM, and Supabase for file storage. Authentication and session management are handled with Passport.js and a Prisma-backed session store.

(Also I have to add the functionality to share folders, but my adhd ahh mind is doing other things rn lol.)

Deployed at: https://fileupload-two.vercel.app/
---

## Features

- User authentication with session-based login
- Secure file uploads
- Personal file storage (user-scoped)
- Persistent sessions using Prisma
- Cloud file storage via Supabase
- Relational database using PostgreSQL
- ORM-powered data access with Prisma

---

## Tech Stack

### Backend
- **Node.js**
- **Express.js** – Web framework
- **PostgreSQL** – Primary database
- **Prisma ORM** – Database schema and queries

### Authentication & Sessions
- **Passport.js** – Authentication middleware
- **Prisma Session Store** – Session persistence in PostgreSQL

### File Handling
- **Multer** – Middleware for handling multipart/form-data (file uploads)
- **Supabase Storage** – File storage backend

---

## Architecture Overview

1. Users authenticate using Passport.js.
2. Sessions are stored in PostgreSQL using a Prisma-based session store.
3. Files are uploaded through Multer middleware.
4. Uploaded files are stored in Supabase Storage.
5. File metadata (ownership, filenames, paths, etc.) is persisted in PostgreSQL via Prisma.
6. Users can only access their own files.

---

## Prerequisites

- Node.js (v18 or higher recommended)
- PostgreSQL database
- Supabase project with Storage enabled
- npm or yarn

---

## Environment Variables

Create a `.env` file in the root of the project with the following variables:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/db_name

SESSION_SECRET=your_session_secret

SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_BUCKET_NAME=your_bucket_name
