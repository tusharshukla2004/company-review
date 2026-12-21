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

function validateReviewInput(body) {
  const { companyName, pros, cons, rating } = body;
  const cleanCompanyName = typeof companyName === "string" ? companyName.trim() : "";
  const cleanPros = typeof pros === "string" ? pros.trim() : "";
  const cleanCons = typeof cons === "string" ? cons.trim() : "";
  const numericRating = Number(rating);

  if (!cleanCompanyName || !cleanPros || !cleanCons) {
    return { error: "Company name, pros, and cons are required." };
  }

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { error: "Rating must be between 1 and 5." };
  }

  return {
    data: {
      companyName: cleanCompanyName,
      pros: cleanPros,
      cons: cleanCons,
      rating: numericRating
    }
  };
}

function createReview(request, response) {
  const { error, data } = validateReviewInput(request.body);
  if (error) {
    return response.status(400).json({ message: error });
  }

  const reviews = readReviews();
  const existingIndex = reviews.findIndex(
    (review) => review.companyName.toLowerCase() === data.companyName.toLowerCase()
  );

  if (existingIndex !== -1) {
    const updatedReview = {
      ...reviews[existingIndex],
      ...data,
      createdAt: new Date().toISOString()
    };

    reviews[existingIndex] = updatedReview;
    fs.writeFileSync(reviewsFile, `${JSON.stringify(reviews, null, 2)}\n`, "utf8");

    return response.status(200).json(updatedReview);
  }

  const newReview = {
    id: randomUUID(),
    ...data,
    createdAt: new Date().toISOString()
  };

  reviews.unshift(newReview);
  fs.writeFileSync(reviewsFile, `${JSON.stringify(reviews, null, 2)}\n`, "utf8");

  return response.status(201).json(newReview);
}

function updateReview(request, response) {
  const { error, data } = validateReviewInput(request.body);
  if (error) {
    return response.status(400).json({ message: error });
  }

  const reviews = readReviews();
  const index = reviews.findIndex((review) => review.id === request.params.id);

  if (index === -1) {
    return response.status(404).json({ message: "Review not found." });
  }

  const updatedReview = {
    ...reviews[index],
    ...data,
    createdAt: new Date().toISOString()
  };

  reviews[index] = updatedReview;
  fs.writeFileSync(reviewsFile, `${JSON.stringify(reviews, null, 2)}\n`, "utf8");

  return response.status(200).json(updatedReview);
}

function deleteReview(request, response) {
  const reviews = readReviews();
  const index = reviews.findIndex((review) => review.id === request.params.id);

  if (index === -1) {
    return response.status(404).json({ message: "Review not found." });
  }

  reviews.splice(index, 1);
  fs.writeFileSync(reviewsFile, `${JSON.stringify(reviews, null, 2)}\n`, "utf8");

  return response.status(200).json({ message: "Review deleted." });
}

module.exports = {
  getReviews,
  createReview,
  updateReview,
  deleteReview
};
