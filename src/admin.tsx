import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

function AdminApp() {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="admin">
      <p className="brand">Махалля · служебная сводка</p>
      <h1>Только для владельца</h1>
      <form
        className="panel stack admin-login"
        onSubmit={(event) => {
          event.preventDefault();
          setError(passcode.trim() ? "Служебный вход доступен только на рабочем контуре." : "Введите код владельца");
        }}
      >
        <label>
          Код владельца
          <input type="password" autoComplete="current-password" value={passcode} onChange={(event) => setPasscode(event.target.value)} />
        </label>
        {error ? <p className="alert">{error}</p> : null}
        <button type="submit" className="solid">
          Войти
        </button>
        <a href="/">На главную Махалли</a>
      </form>
    </main>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Не найден корневой элемент");

createRoot(root).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>,
);
