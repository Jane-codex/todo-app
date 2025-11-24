import _React, { useState, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import TodoList from "./components/TodoList";
import "./CSS/App.css";

function App() {
  const [showWelcome, setShowWelcome] = useState(true);
 

  useEffect(() => {
    const timer = setTimeout(() => setShowWelcome(false), 3500);
    return () => clearTimeout(timer);
  }, []);

  

  return (
    <div className="App">
      {showWelcome ? (
        <div className="welcome-overlay">
          <h1 className="welcome-header">Welcome! 👋</h1>
          <p className="typewriter">Loading your workspace...</p>
        </div>
      ) : (
        <>
          <header className="header">
            <h1>My Todo App</h1>

            {/* 🌟 Main Add Project button in header */}
            <button
              onClick={() =>
                document.dispatchEvent(new CustomEvent("open-project-modal"))
              }
              className="add-project-btn"
            >
              + Add Project
            </button>
          </header>

          <TodoList
           
          />

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#333",
                color: "#fff",
                borderRadius: "10px",
                padding: "10px 16px",
              },
            }}
          />
        </>
      )}
    </div>
  );
}

export default App;



























/* import { FaPen, FaClipboardList } from "react-icons/fa";
import TodoList from "./components/TodoList";
import "./CSS/App.css";

  function App() {

    return (
      < div className="App">
        <div className="header">
          <div className="logoside">
        <FaPen />
        <h1>My Todo App</h1>
        <FaClipboardList />
          </div>
        </div>
    <TodoList />
      </div>
    );
  };

  export default App */

