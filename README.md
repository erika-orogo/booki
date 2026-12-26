# Booki 📚

**A personal digital bookshelf.** You can search for books, build your own shelf, track what you're reading, and rate and review the books you've finished.

Booki was our final team project at Dev Academy Aotearoa. **I was the product owner**, and I built the shelf, the book page, ratings and reviews, much of the testing, the design, and the accessibility work.

**🔗 Live site:** [booki-nfvy.onrender.com](https://booki-nfvy.onrender.com/)

## Features

- Sign up and sign in securely with Auth0
- A personal shelf that only you can see
- Search for books with the Google Books API
- Track each book as Wishlist, Reading or Finished, and filter your shelf by status
- Rate and review the books you've finished
- A page for each book, with a "No Book Cover" fallback
- Works on phones and narrow screens

## How it works

- **Client:** React and TypeScript, with TanStack Query hooks (such as `useBooks` and `useUpdateFinishedBook`) calling the API through Superagent.
- **API:** an Express REST API under `/api/v1/books` and `/api/v1/users`, using Knex with SQLite.
- **Auth:** Auth0 handles sign-in. Every API route uses `express-jwt` middleware to verify the Auth0 access token (RS256, via JWKS). Each query uses the token's user ID (`auth.sub`), so people can only see and change their own books. Requests without a valid token get a `401`.

## My role and contributions

- **Product owner:** kept track of what we were building and how the pieces fitted together, through stand-ups, pair programming and code reviews.
- **Data and sign-in:** created the users and books tables with migrations and seed data, and connected Auth0 to the app.
- **The shelf:** built the shelf so it only lists the signed-in person's books, and protected the route so signed-out visitors are redirected.
- **Single book page:** built the full path for opening one book, from the database function and API route to the client call and React hook.
- **Ratings and reviews:** added star ratings and a review box to finished books, saved through a `PATCH` route from the database to the page.
- **Testing:** wrote a large share of the 113 tests in the suite, using Vitest, Testing Library and Supertest. Route tests mock the database and Auth0 so they test the API logic on its own. They cover the shelf, an empty shelf, requests with no token (`401`), single books at the database, route and page level, adding a book, the "No Book Cover" fallback, and the narrow-screen layout.
- **Design and accessibility:** designed the app, added media queries for narrow screens, and fixed contrast, focus rings and alt text.

## Challenges and what I learned

**Merging two branches that changed the same files**

I was still working on my design branch, `booki-css`, when Sohaimy merged her delete confirmation into `main`. We had both changed `Shelf.tsx` and `Book.tsx`. On `main`, deleting a book now asked "Are you sure?" first, but the shelf still showed each book's status as a small arrow. On my branch, the status was a coloured pill, but delete was still the old button.

When I merged `main` into my branch, Git couldn't combine those files on its own, so I resolved the conflict by hand. I kept Sohaimy's confirm dialog and red delete mark, and I kept my status pills. It taught me to read both sides of a conflict before choosing, and to merge `main` into a long-running branch more often.

## What I'd improve next

1. **Moods and genres:** let readers tag each book with a genre or a mood (like cosy, heartwarming or suspense), and show which kinds of books they read most.
2. **Recommendations:** suggest what to read next, based on the genres, moods and ratings of the books someone has loved most.

## Tech stack

- **Frontend:** React, TypeScript, React Router, TanStack Query, Tailwind CSS
- **Backend:** Node.js, Express, Knex.js, SQLite
- **Auth and APIs:** Auth0 (`express-jwt`, `jwks-rsa`), Google Books API
- **Testing and tools:** Vitest, Testing Library, Supertest, Vite, ESLint, Prettier, Git and GitHub

## Run it locally

You'll need Node.js and a [Google Books API key](https://developers.google.com/books/docs/v1/using#APIKey). Auth0 is already set up for `localhost:5173`.

```bash
git clone https://github.com/erika-orogo/booki.git
cd booki
npm install
```

Create a `.env` file in the project folder:

```
GOOGLE_BOOKS_API_KEY=your-api-key
```

Set up the database, then start the app:

```bash
npm run knex migrate:latest
npm run knex seed:run
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

To run the tests once, use `npx vitest run`. `npm test` runs them in watch mode.

## Team

Booki was designed and built by:

- **Erika Orogo:** the database, Auth0, the shelf, the book page, ratings and reviews, testing, design and accessibility
- **Sohaimy Ly:** Google Books search, adding and deleting books, the login and sign-up buttons, shelf filtering and the Render deploy
- **Dylan Bates:** the landing page, adding books to the shelf and reading progress

This repo is my portfolio copy of our team project.

Thank you to Dev Academy Aotearoa, our facilitators and our cohort for their guidance and support.
