import "dotenv/config";
import app, { connectToDatabase } from "./index";

const port = Number(process.env.PORT || 5000);

connectToDatabase()
  .then(() => app.listen(port, () => console.log(`QuizArena API running on port ${port}`)))
  .catch(error => {
    console.error("MongoDB connection failed:", error instanceof Error ? error.message : error);
    process.exit(1);
  });
