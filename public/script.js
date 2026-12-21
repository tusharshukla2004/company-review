const reviewForm = document.querySelector("#review-form");
const formTitle = document.querySelector("#form-title");
const submitButton = reviewForm.querySelector('button[type="submit"]');
const formMessage = document.querySelector("#form-message");
const reviewsMessage = document.querySelector("#reviews-message");
const reviewsList = document.querySelector("#reviews-list");
const reviewCount = document.querySelector("#review-count");

let editingReviewId = null;

function makeReviewCard(review) {
  const card = document.createElement("article");
  card.className = "review-card";

  const header = document.createElement("div");
  header.className = "review-card-header";

  const company = document.createElement("div");
  const companyName = document.createElement("h3");
  companyName.textContent = review.companyName;

  const date = document.createElement("p");
  date.className = "review-date";
  date.textContent = new Date(review.createdAt).toLocaleDateString();
  company.append(companyName, date);

  const rating = document.createElement("span");
  rating.className = "review-rating";
  rating.setAttribute("aria-label", `${review.rating} out of 5 stars`);
  rating.textContent = `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;
  header.append(company, rating);
  card.append(header);

  for (const [title, text] of [["Pros", review.pros], ["Cons", review.cons]]) {
    const detail = document.createElement("section");
    detail.className = "review-detail";

    const heading = document.createElement("h4");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = text;

    detail.append(heading, paragraph);
    card.append(detail);
  }

  const actions = document.createElement("div");
  actions.className = "review-actions";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "action-button";
  editButton.textContent = "Edit";
  editButton.addEventListener("click", () => startEditing(review));

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "action-button delete";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", () => deleteReview(review.id));

  actions.append(editButton, deleteButton);
  card.append(actions);

  return card;
}

function startEditing(review) {
  editingReviewId = review.id;
  reviewForm.elements.companyName.value = review.companyName;
  reviewForm.elements.pros.value = review.pros;
  reviewForm.elements.cons.value = review.cons;
  const ratingInput = reviewForm.querySelector(`input[name="rating"][value="${review.rating}"]`);
  if (ratingInput) {
    ratingInput.checked = true;
  }
  formTitle.textContent = "Edit review";
  submitButton.textContent = "Update review";
  formMessage.textContent = "";
  formMessage.classList.remove("error");
  reviewForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function deleteReview(id) {
  try {
    const response = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    if (!response.ok) {
      throw new Error("Could not delete the review.");
    }
    if (editingReviewId === id) {
      editingReviewId = null;
      reviewForm.reset();
      formTitle.textContent = "Add a review";
      submitButton.textContent = "Submit review";
    }
    await loadReviews();
  } catch (error) {
    reviewsMessage.textContent = error.message;
    reviewsMessage.classList.add("error");
  }
}

async function loadReviews() {
  reviewsMessage.textContent = "Loading reviews...";
  reviewsMessage.classList.remove("error");

  try {
    const response = await fetch("/api/reviews");
    if (!response.ok) {
      throw new Error("Could not load reviews. Please refresh the page.");
    }

    const reviews = await response.json();
    reviewsList.replaceChildren(...reviews.map(makeReviewCard));
    reviewCount.textContent =
      `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`;
    reviewsMessage.textContent =
      reviews.length ? "" : "No reviews yet. Be the first to add one.";
  } catch (error) {
    reviewsMessage.textContent = error.message;
    reviewsMessage.classList.add("error");
  }
}

reviewForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessage.textContent = "";
  formMessage.classList.remove("error");

  const formData = new FormData(reviewForm);
  const review = {
    companyName: formData.get("companyName"),
    pros: formData.get("pros"),
    cons: formData.get("cons"),
    rating: Number(formData.get("rating"))
  };

  const submitButton = reviewForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const url = editingReviewId ? `/api/reviews/${editingReviewId}` : "/api/reviews";
    const method = editingReviewId ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(review)
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not submit the review.");
    }

    const wasEditing = Boolean(editingReviewId);
    editingReviewId = null;
    reviewForm.reset();
    formTitle.textContent = "Add a review";
    submitButton.textContent = "Submit review";
    formMessage.textContent = wasEditing
      ? "Review updated successfully."
      : "Review submitted successfully.";
    await loadReviews();
  } catch (error) {
    formMessage.textContent = error.message;
    formMessage.classList.add("error");
  } finally {
    submitButton.disabled = false;
  }
});

loadReviews();
