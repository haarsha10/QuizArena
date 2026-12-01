import "dotenv/config";
import app, { connectToDatabase } from "./index";
import { seedQuestions } from "./seed";

const port = Number(process.env.PORT || 5000);

connectToDatabase()
  .then(async () => {
    await seedQuestions();
    app.listen(port, () => console.log(`QuizArena API running on port ${port}`));
  })
  .catch(error => {
    console.error("QuizArena API startup failed:", error instanceof Error ? error.message : error);
    process.exit(1);
  });
