import { useEffect, useState } from "react";
import {
  Button,
  Card,
  CardContent,
  Typography,
  Container,
  CircularProgress,
  Box,
} from "@mui/material";
import "./App.css";

function App() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchQuestions = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "https://the-trivia-api.com/v2/questions?limit=5"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch questions.");
      }

      const data = await response.json();

      const formattedQuestions = data.map((question) => {
        const allAnswers = shuffleArray([
          ...question.incorrectAnswers,
          question.correctAnswer,
        ]);

        return {
          id: question.id,
          question: question.question.text,
          correctAnswer: question.correctAnswer,
          answers: allAnswers,
          selectedAnswer: null,
          isCorrect: null,
        };
      });

      setQuestions(formattedQuestions);
    } catch (err) {
      setError("Something went wrong while loading trivia questions.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleAnswerClick = (questionId, answer) => {
    setQuestions((prevQuestions) =>
      prevQuestions.map((q) => {
        if (q.id !== questionId || q.selectedAnswer !== null) {
          return q;
        }

        return {
          ...q,
          selectedAnswer: answer,
          isCorrect: answer === q.correctAnswer,
        };
      })
    );
  };

  const answeredCount = questions.filter(
    (q) => q.selectedAnswer !== null
  ).length;

  const score = questions.filter((q) => q.isCorrect).length;

  return (
    <Container maxWidth="md" className="app-container">
      <Typography variant="h3" align="center" gutterBottom>
        Trivia Game
      </Typography>

      <Box className="top-bar">
        <Typography variant="h6">
          Score: {score} / {questions.length}
        </Typography>

        <Button
          variant="contained"
          onClick={fetchQuestions}
          disabled={answeredCount !== questions.length && questions.length > 0}
        >
          Generate New Questions
        </Button>
      </Box>

      {loading && (
        <Box className="loading-box">
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Typography color="error" align="center">
          {error}
        </Typography>
      )}

      {!loading &&
        !error &&
        questions.map((q, index) => (
          <Card key={q.id} className="question-card">
            <CardContent>
              <Typography variant="h5" gutterBottom>
                {index + 1}. {q.question}
              </Typography>

              <Box className="answers-container">
                {q.answers.map((answer, i) => {
                  let buttonClass = "answer-button";

                  if (q.selectedAnswer !== null) {
                    if (answer === q.correctAnswer) {
                      buttonClass += " correct";
                    } else if (answer === q.selectedAnswer) {
                      buttonClass += " incorrect";
                    }
                  }

                  return (
                    <Button
                      key={i}
                      variant="outlined"
                      className={buttonClass}
                      onClick={() => handleAnswerClick(q.id, answer)}
                      disabled={q.selectedAnswer !== null}
                    >
                      {answer}
                    </Button>
                  );
                })}
              </Box>

              {q.selectedAnswer !== null && (
                <Typography
                  className={q.isCorrect ? "feedback correct-text" : "feedback incorrect-text"}
                >
                  {q.isCorrect
                    ? "Correct!"
                    : `Incorrect. Correct answer: ${q.correctAnswer}`}
                </Typography>
              )}
            </CardContent>
          </Card>
        ))}
    </Container>
  );
}

function shuffleArray(array) {
  const copiedArray = [...array];

  for (let i = copiedArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copiedArray[i], copiedArray[j]] = [copiedArray[j], copiedArray[i]];
  }

  return copiedArray;
}

export default App;