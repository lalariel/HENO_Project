import { useState } from "react";
import DeleteChallenge from "./components/DeleteChallenge";
import CreateChallenge from "./components/CreateChallenge";
import GetChallenges from "./components/GetChallenges";
import UpdateChallenge from "./components/UpdateChallenge";
import { AppBackground, BrandLogo, Button, Card } from "./components/ui";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function DevelopmentDashboard() {
  const [message, setMessage] = useState("טרם בוצעה בדיקה");

  const checkBackend = async () => {
    setMessage("בודק חיבור...");

    try {
      const response = await fetch(`${API_URL}/health/database`);

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const data = await response.json();

      setMessage(`החיבור לשרת ולבסיס הנתונים הצליח: ${data.database}`);
    } catch {
      setMessage("שגיאה בחיבור לשרת");
    }
  };

  return (
    <AppBackground variant="workspace">
      <main className="app-page" dir="rtl">
        <div className="app-container">
          <header className="app-header">
            <BrandLogo variant="full" size="large" />
            <p>ניהול אתגרים ובדיקת תשתית</p>
          </header>

          <CreateChallenge />

          <div className="app-grid">
            <Card
              as="section"
              variant="elevated"
              padding="lg"
              title="רשימת אתגרים"
            >
              <GetChallenges />
            </Card>

            <Card
              as="section"
              variant="elevated"
              padding="lg"
              title="עדכון אתגר"
            >
              <UpdateChallenge />
            </Card>

            <Card
              as="section"
              variant="elevated"
              padding="lg"
              title="מחיקת אתגר"
            >
              <DeleteChallenge />
            </Card>
          </div>

          <Card
            as="section"
            variant="outlined"
            padding="lg"
            title="בדיקת תשתית המערכת"
            className="app-health"
          >
            <Button type="button" variant="primary" onClick={checkBackend}>
              בדיקת חיבור לשרת
            </Button>
            <p className="app-health-message" role="status">
              {message}
            </p>
          </Card>
        </div>
      </main>
    </AppBackground>
  );
}

export default DevelopmentDashboard;
