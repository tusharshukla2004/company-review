# Company Reviews

A small review app using HTML, CSS, browser JavaScript, and Node.js with Express. Reviews are saved in `data/reviews.json`, so they remain after the server restarts.

## Run it

1. Install Node.js if it is not already installed.
2. Open a terminal in this folder and run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000` in your browser.

Do not open `public/index.html` directly: the page needs the Node.js server for its reviews API.

## What happens when you submit a review?

1. `public/script.js` reads the form and sends a JSON `POST` request to `/api/reviews`.
2. `routes/reviewRoutes.js` maps the request to `controllers/reviewController.js`.
3. The controller validates the input and delegates data operations to `models/reviewModel.js`.
4. The model reads or adds the review in `data/reviews.json`.
5. The page requests the reviews with `GET /api/reviews` and renders them.

## Project structure

- **View:** `public/index.html`, `public/styles.css`, and `public/script.js` render the browser UI.
- **Controller:** `controllers/reviewController.js` handles validation and JSON file operations.
- **Routes:** `routes/reviewRoutes.js` connects `/api/reviews` endpoints to the controller.
- **Server:** `server.js` configures Express and starts the app.
