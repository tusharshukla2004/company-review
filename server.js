const express = require("express");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = 3000;
const DATA_DIRECTORY = path.join(__dirname, "data");
const REVIEWS_FILE = path.join(DATA_DIRECTORY, "reviews.json");

fs.mkdirSync(DATA_DIRECTORY, { recursive: true });

if (!fs.existsSync(REVIEWS_FILE)) {
  fs.writeFileSync(REVIEWS_FILE, "[]\n", "utf8");
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readReviews() {
  const fileContents = fs.readFileSync(REVIEWS_FILE, "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(fileContents);
}

function saveReviews(reviews) {
  fs.writeFileSync(REVIEWS_FILE, `${JSON.stringify(reviews, null, 2)}\n`, "utf8");
}

app.get("/api/reviews", (request, response) => {
  response.json(readReviews());
});

app.post("/api/reviews", (request, response) => {
  const { companyName, pros, cons, rating } = request.body;
  const cleanCompanyName = typeof companyName === "string" ? companyName.trim() : "";
  const cleanPros = typeof pros === "string" ? pros.trim() : "";
  const cleanCons = typeof cons === "string" ? cons.trim() : "";
  const numericRating = Number(rating);

  if (!cleanCompanyName || !cleanPros || !cleanCons) {
    return response.status(400).json({
      message: "Company name, pros, and cons are required."
    });
  }

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return response.status(400).json({ message: "Rating must be between 1 and 5." });
  }

  const reviews = readReviews();
  const newReview = {
    id: randomUUID(),
    companyName: cleanCompanyName,
    pros: cleanPros,
    cons: cleanCons,
    rating: numericRating,
    createdAt: new Date().toISOString()
  };

  reviews.unshift(newReview);
  saveReviews(reviews);

  response.status(201).json(newReview);
});

app.listen(PORT, () => {
  console.log(`Company Reviews app is running at http://localhost:${PORT}`);
});
