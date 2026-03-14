import { useState, useEffect } from "react";
import {
  Send,
  Trash2,
  Settings,
  Bot,
  Sun,
  Moon,
  Menu,
  Share2
} from "lucide-react";
import ai from "./gemini";

function App() {

  const [question, setQuestion] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("chatHistory")) || [];
    setHistory(stored);
  }, []);

  const saveHistory = (q) => {
    const updated = [q, ...history];
    setHistory(updated);
    localStorage.setItem("chatHistory", JSON.stringify(updated));
  };

  const removeHistory = (index) => {
    const updated = history.filter((_, i) => i !== index);
    setHistory(updated);
    localStorage.setItem("chatHistory", JSON.stringify(updated));
  };

  const shareChat = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("Link copied to clipboard!");
  };

  const askQuestion = async () => {

    if (!question.trim()) return;

    const currentQuestion = question;

    saveHistory(currentQuestion);
    setQuestion("");
    setLoading(true);

    try {

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: currentQuestion
      });

      setResult(response.text);

    } catch (error) {

      console.log(error);
      setResult("⚠️ Error generating response. Please try again.");

    }

    setLoading(false);
  };

  return (

    <div className={`flex h-screen transition-all duration-500 ${darkMode ? "bg-zinc-900 text-white" : "bg-gray-100 text-black"}`}>

      {/* Sidebar */}
      <div
        className={`flex flex-col border-r border-zinc-700 transition-all duration-500 ${
          sidebarOpen ? "w-64" : "w-16"
        }`}
      >

        <div className="flex justify-end p-4">
          <Menu
            className="cursor-pointer"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          />
        </div>

        {sidebarOpen && (
          <>
            <div className="px-4 pb-2 font-bold text-lg">
              Recent
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar">

              {history.map((item, index) => (

                <div
                  key={index}
                  className="flex justify-between items-center bg-zinc-800 hover:bg-zinc-700 p-2 rounded transition"
                >

                  <span
                    className="text-sm cursor-pointer"
                    onClick={() => setQuestion(item)}
                  >
                    {item}
                  </span>

                  <Trash2
                    size={16}
                    className="cursor-pointer text-red-400 hover:scale-110 transition"
                    onClick={() => removeHistory(index)}
                  />

                </div>

              ))}

            </div>

            <div className="p-4 flex justify-end gap-4 border-t border-zinc-700">

              <button
                onClick={() => setDarkMode(!darkMode)}
                className="cursor-pointer hover:rotate-180 transition duration-300"
              >
                {darkMode ? <Sun /> : <Moon />}
              </button>

              <Share2
                className="cursor-pointer hover:rotate-180 transition duration-300"
                onClick={shareChat}
              />

              <Settings className="cursor-pointer hover:rotate-90 transition duration-300" />

            </div>
          </>
        )}

      </div>

      {/* Main section */}
      <div className="flex-1 p-10 relative">

        <div className="flex items-center gap-2 mb-6">
          <Bot />
          <h1 className="font-bold text-lg">ChatWithBot</h1>
        </div>

        <div className="h-[75vh] overflow-y-auto no-scrollbar">

          {!result && !loading && (
            <div className="text-center mt-32 text-3xl font-semibold animate-fadeIn">
              How can I help you today?
            </div>
          )}

          {loading && (
            <div className="text-center mt-32 animate-pulse text-xl">
              Thinking...
            </div>
          )}

          {result && !loading && (
            <div className="max-w-3xl leading-7 animate-slideUp">
              {result}
            </div>
          )}

        </div>

        {/* Search bar */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-zinc-800 w-1/2 rounded-3xl border border-zinc-700 flex items-center p-2">

          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") askQuestion();
            }}
            className="flex-1 bg-transparent p-3 outline-none"
            placeholder="Ask Me Anything"
          />

          <button
            onClick={askQuestion}
            className="bg-blue-500 p-3 rounded-full hover:bg-blue-600 hover:scale-110 transition"
          >
            <Send size={18} />
          </button>

        </div>

      </div>

    </div>
  );
}

export default App;