# Second Brain Backend

This is the backend API for the Brain Cache application, built with Node.js, Express, and TypeScript. A project to help you remember all the things you want to remember but don't want to take up your headspace

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** MongoDB
- **Validation:** Zod
- **Authentication:** JWT & Bcrypt
- **Containerization:** Docker

## Features

- **User Auth:** Signup and Signin with JWT.
- **Content Management:** Create, Read, and Delete content (YouTube, Twitter, Documents, Links).
- **Tagging:** (Yet to implement) Support for tags.
- **Brain Sharing:** Generate a unique shareable link for your "brain"

## API Endpoints

- `POST /api/v1/signup` - Create a new user.
- `POST /api/v1/signin` - Login and get a token.
- `POST /api/v1/content` - Add new content (Protected).
- `GET /api/v1/content` - Get all content for the user (Protected).
- `DELETE /api/v1/content/:id` - Delete specific content (Protected).
- `POST /api/v1/brain/share` - Enable sharing and get a share link (Protected).
- `GET /api/v1/brain/share/:link` - Access a shared brain (Public).