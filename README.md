# Company Reviews

A small review app using HTML, CSS, browser JavaScript, and Node.js with Express. Reviews are saved in `data/reviews.json`, so they remain after the server restarts.

## Run it

1. Install Node.js if it is not already installed.
2. Open a terminal in this folder and run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000` in your browser.

Do not open `public/index.html` directly: the page needs the Node.js server for its reviews API.

## What happens when you submit a review?

1. `public/app.js` reads the form and sends a JSON `POST` request to `/api/reviews`.
2. `server.js` checks the fields and adds the review to `data/reviews.json`.
3. The page requests the reviews with `GET /api/reviews` and renders them.
