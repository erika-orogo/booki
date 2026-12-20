# Booki 📚

Booki is a full stack web application that allows users to create and manage their own digital bookshelf. Users can discover books, organise their reading collection and track their reading progress, all in one place.

This application was developed collaboratively as our final group project at Dev Academy Aotearoa.

## Project Overview

The idea behind Booki was to create a simple and accessible platform for people who enjoy reading and want to keep track of their books. We wanted to bring book discovery, personal collections and reading progress together into a single application.

## Features

- Secure user registration and authentication
- Personal digital bookshelf
- Book discovery using the Google Books API
- Add and remove books from your collection
- Delete confirmation to prevent accidental removal
- Create and manage a wishlist
- Track reading progress
- Filter books by reading status
- View book information and cover images

## Tech Stack

### Frontend

- React
- TypeScript
- Tailwind CSS
- React Router
- TanStack Query

### Backend

- Node.js
- Express.js
- Knex.js
- SQLite

### Authentication and External APIs

- Auth0
- Google Books API

### Development and Testing

- Git and GitHub
- Vitest
- Postman
- Vite

## My Contributions

Throughout the development of Booki, I worked across both the frontend and backend, focusing on user authentication, book management and external API integration.

My individual contributions included:

- **User Authentication:** Integrated Auth0 to enable secure user registration, login and logout.
- **Book Discovery:** Integrated the Google Books API, allowing users to search for books and retrieve book information and cover images.
- **Search Functionality:** Implemented debounced search to reduce unnecessary API requests and improve the search experience.
- **Book Removal:** Developed the functionality to remove books from a user's bookshelf, including a confirmation prompt to prevent accidental deletion.
- **Bookshelf Filtering:** Implemented filtering functionality to allow users to organise and view books based on their reading status.
- **Testing:** Wrote frontend, backend and database tests for the features I developed using Vitest.

Alongside my technical contributions, I collaborated with my teammates through pair programming, daily standups, code reviews and retrospectives.

Working on Booki helped me develop a stronger understanding of authentication, API integration, database interactions and testing within a full stack application. It also gave me practical experience working collaboratively within an Agile development environment.


## Getting Started

### Prerequisites

- Node.js
- npm
- Auth0 account
- Google Books API key

### Installation

1. Clone the repository:

   `git clone https://github.com/sohaimy-ly/Booki.git`

2. Navigate to the project directory:

   `cd Booki`

3. Install the dependencies:

   `npm install`

4. Configure the required environment variables for Auth0 and the Google Books API.

5. Run the database migrations.

6. Start the development server.

## Project Team

Booki was designed and developed collaboratively by:

- [Sohaimy Ly](https://github.com/sohaimy-ly)
- [Erika Orogo](https://github.com/erika-orogo)
- [Dylan Bates](https://github.com/coderdylanbates)

This repository is a personal portfolio copy of our original collaborative project. While the My Contributions section highlights my individual work, the overall application is the result of a collective effort by all three team members.


## Acknowledgements

Thank you to Dev Academy Aotearoa, our facilitators and fellow developers for their guidance, feedback and support throughout the development of this project.
