# Booki 📚

Booki is a full-stack web app for building your own digital bookshelf. You can search for books, save them to your shelf, track your reading, and rate and review the books you've finished.

It was our final group project at Dev Academy Aotearoa, and I was the product owner.

**Live site:** [booki-nfvy.onrender.com](https://booki-nfvy.onrender.com/) (it may take a minute to wake up)

## Features
- Secure sign-up and sign-in with Auth0
- A personal bookshelf that only you can see
- Book search using the Google Books API
- Add and remove books, with a delete confirmation
- Track reading status and progress, and filter your shelf by status
- A page for each book, with its cover or a "No Book Cover" fallback
- Mark a book as finished and leave a star rating and a written review
- Works on small screens

## Tech stack
- **Frontend:** React, TypeScript, Tailwind CSS, React Router, TanStack Query
- **Backend:** Node.js, Express.js, Knex.js, SQLite
- **Auth and APIs:** Auth0, Google Books API
- **Testing and tools:** Vitest, Vite, Postman, Git and GitHub

## My contributions
I worked on the database, sign-in, the shelf, the single-book page, ratings and reviews, a large share of the tests, the design, and accessibility and code quality.

- **Setup and data:** created the users and books tables with a seeded user and three seeded books, and connected Auth0 to the app
- **The shelf:** the shelf lists only the signed-in person's books, and the route is protected so signed-out visitors are sent away
- **Single book page:** opening a book loads that person's copy, through the database function, route, client call and hook
- **Finished books:** added stars and a review box, and saved the rating and review through the database, route, client function and hook
- **Tests:** the shelf list, an empty shelf and the books route (including a request with no token); a single book at the database, route and page level; the landing heading and buttons; adding a book; the "No Book Cover" fallback; saving a rating and review; and the narrow-screen layout
- **Design:** chose the fonts and the cream, brown, gold and terracotta palette, and styled the landing page, header, footer, shelf, add-a-book page and book page, including the garden background, status pills, a styled shelf filter and matching status dropdown, and loading screens
- **Accessibility and code quality:** added image descriptions, darker buttons, error text and search border, and keyboard focus rings; swapped the landing image for a smaller WebP; and shared the rating star and dropdown arrow between the shelf and book page

As product owner, I kept track of what we were building and how it fitted together. We worked through pair programming, stand-ups and code reviews.

## What I learned
Splitting the work by feature meant each of us could build a full slice without getting in each other's way. Writing tests at every layer felt slow at first, but it saved time when we joined everything together.

## What I'd improve next
**Small fixes**
- **Manual page count:** when Google Books doesn't give a page count, let people enter one so they can still track their progress
- **Landing heading contrast:** put a plain background behind "Home for your books" on the garden photo, to close the last accessibility item

**Bigger features**
- **Custom shelves:** let people make their own lists, like Favourites, To reread or Book club, and put a book on more than one
- **A reading journal:** dated notes while reading, start and finish dates, and a year view of the books you finished and loved

## Getting started
You'll need Node.js, npm, an Auth0 account and a Google Books API key.

```bash
git clone https://github.com/erika-orogo/booki.git
cd booki
npm install
```

Set up the environment variables for Auth0 and the Google Books API, run the database migrations, then start the development server with `npm run dev`.

## Project team
Booki was designed and built by **Sohaimy Ly**, **Erika Orogo** and **Dylan Bates**.

- **Sohaimy** built the Google Books search (with debounced search), adding and deleting books with a confirmation, the login and sign-up buttons, shelf filtering and the Render deploy
- **Dylan** built the landing page, adding books to the shelf and reading progress

This repo is my personal portfolio copy of our team project. The "My contributions" section covers my own work, but Booki is the result of all three of us working together.

## Acknowledgements
Thank you to Dev Academy Aotearoa, our facilitators and our cohort for their guidance and support.
