const express = require("express");
const path = require("path");
const fs = require("fs");
const reviewRoutes = require("./routes/reviewRoutes");

const app = express();
const PORT = 3000;
const dataDirectory = path.join(__dirname, "data");
const reviewsFile = path.join(dataDirectory, "reviews.json");

fs.mkdirSync(dataDirectory, { recursive: true });

if (!fs.existsSync(reviewsFile)) {
  fs.writeFileSync(reviewsFile, "[]\n", "utf8");
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/reviews", reviewRoutes);

app.listen(PORT, () => {
  console.log(`Company Reviews app is running at http://localhost:${PORT}`);
});
