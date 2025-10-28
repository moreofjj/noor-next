"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface Memory {
  id: string;
  text: string;
  quote: string;
  color: string;
  createdAt: string;
}

const COLORS = ["#FDE68A", "#C7F9CC", "#BFDBFE", "#FBCFE8", "#E9D5FF"];
const QUOTES = [
  "ألا بذكر الله تطمئن القلوب 💛",
  "ومن يتوكل على الله فهو حسبه 🌿",
  "سيجعل الله بعد عسر يسرا 💫",
  "ولئن شكرتم لأزيدنكم 🌷",
  "إن مع العسر يسرا 🌙",
];
const randomRotation = Math.random() * 30 - 15; // -15° to +15°
const randomX = Math.random() * 80; // percentage of viewport width
const randomY = Math.random() * 60; // 0–60% of viewport height


export default function Home() {
  const [text, setText] = useState("");
  const [memories, setMemories] = useState<Memory[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("noor_memories");
    if (saved) setMemories(JSON.parse(saved));
  }, []);

  function save(list: Memory[]) {
    localStorage.setItem("noor_memories", JSON.stringify(list));
  }

  async function addMemory() {
  if (!text.trim()) return;

  const color = COLORS[Math.floor(Math.random() * COLORS.length)];

  // 🧠 Call AI route
  let quote = "";
  try {
    const res = await fetch("/api/reflect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();
    quote = data.quote || "تذكّري أن النية الصالحة هي نور القلب 🤍";
  } catch (err) {
    console.error("AI request failed:", err);
    quote = "تذكّري أن النية الصالحة هي نور القلب 🤍";
  }

  const newMemory: Memory = {
    id: crypto.randomUUID(),
    text: text.trim(),
    quote,
    color,
    createdAt: new Date().toISOString(),
  };

  const updated = [newMemory, ...memories];
  setMemories(updated);
  save(updated);
  setText("");
}


  function deleteMemory(id: string) {
    const updated = memories.filter((m) => m.id !== id);
    setMemories(updated);
    localStorage.setItem("noor_memories", JSON.stringify(updated));
  }



  return (
    <main className="max-w-2xl mx-auto py-10 px-6 text-center">
      <h1 className="text-4xl font-semibold mb-2 text-gray-800">ذاكرة النور ✨</h1>
      <p className="text-gray-600 mb-10">
        دوّني لحظاتك الإيمانية الصغيرة واحتفظي بها كذكريات مضيئة تبعث الطمأنينة.
      </p>

      <div className="mb-8">
        <textarea
          placeholder="اكتبي لحظة نورك اليوم..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-2xl border p-4 text-right focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none h-28"
        />
        <button
          onClick={addMemory}
          className="mt-3 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl transition"
        >
          أضيفي بطاقة نور
        </button>
      </div>

<div className="relative w-full h-[100vh] mt-[-50px]">
  {memories.map((m) => (
    <MemoryCard key={m.id} memory={m} deleteMemory={deleteMemory} />
  ))}
</div>

    </main>
  );
}

// 🪄 مكوّن البطاقة (بـ flipping animation)
function MemoryCard({
  memory,
  deleteMemory,
}: {
  memory: Memory;
  deleteMemory: (id: string) => void;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
  <motion.div
  className="absolute w-64 h-52 cursor-pointer"
  style={{
    top: `${randomY}%`,
    left: `${randomX}%`,
    perspective: 1000,
    rotate: `${randomRotation}deg`,
  }}
  onClick={() => setFlipped(!flipped)}
  whileHover={{ scale: 1.08, rotate: 0, zIndex: 20 }}
  transition={{ duration: 0.3 }}
>

      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="absolute inset-0 rounded-2xl shadow-lg border flex flex-col gap-2 p-5 text-right"
        style={{ transformStyle: "preserve-3d" }}
      >
        <motion.div
          className="absolute inset-0 rounded-2xl flex flex-col justify-between p-5"
          style={{
            background: memory.color,
            backfaceVisibility: "hidden",
            rotateY: 0,
            transformStyle: "preserve-3d",
          }}
        >
          <div className="flex justify-between items-start">
            <div className="text-xs opacity-70">
              {new Date(memory.createdAt).toLocaleString("ar-SA")}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteMemory(memory.id);
              }}
              className="ml-auto text-gray-500 hover:text-red-600 text-sm font-bold"
              title="احذف البطاقة"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <p className="text-lg font-medium leading-7">{memory.text}</p>
            <blockquote className="text-base italic opacity-80 mt-2">“{memory.quote}”</blockquote>
          </div>
        </motion.div>

        <motion.div
          className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center text-center text-gray-800 p-5"
          style={{
            background: "#fffaf5",
            backfaceVisibility: "hidden",
            rotateY: 180,
            transformStyle: "preserve-3d",
          }}
        >
          <p className="text-lg font-semibold text-gray-700 mb-1">🌙</p>
          <p className="text-sm font-medium text-gray-600">لحظة من النور تبقى في القلب 🤍</p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
