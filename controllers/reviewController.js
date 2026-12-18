const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const reviewsFile = path.join(__dirname, "..", "data", "reviews.json");

function readReviews() {
  const fileContents = fs.readFileSync(reviewsFile, "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(fileContents);
}

function getReviews(request, response) {
  response.json(readReviews());
}

function createReview(request, response) {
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
    return response.status(400).json({
      message: "Rating must be between 1 and 5."
    });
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
  fs.writeFileSync(reviewsFile, `${JSON.stringify(reviews, null, 2)}\n`, "utf8");

  return response.status(201).json(newReview);
}

module.exports = {
  getReviews,
  createReview
};
