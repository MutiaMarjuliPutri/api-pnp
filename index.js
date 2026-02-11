require("dotenv").config();
const express = require("express");
const app = express();

app.use(express.json());

// use routes from src folder
app.use("/api/semesters", require("./src/routes/semesters"));
app.use("/api/students", require("./src/routes/students"));
app.use("/api/courses", require("./src/routes/courses"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
