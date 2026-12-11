"use client";

import { useState, useEffect, useRef } from "react";

const commands = [
  { command: "$ npm create next-app@latest", delay: 2500 },
  { command: "# Creating a new Next.js app...", delay: 1800 },
  { command: "# Done!", delay: 800 },
  { command: "$ git add .", delay: 400 },
  { command: "$ git commit -m 'initial commit'", delay: 1200 },
  { command: "$ git push origin main", delay: 2200 },
  { command: "# Remote: Counting objects... done.", delay: 1500 },
  { command: "$ git log --oneline --all", delay: 800 },
  { command: "a1b2c3d Initial commit\nf4e5r6t Added homepage\n8o9i0u1 Updated reading page\n", delay: 2000 },
  { command: "$ cat README.md", delay: 600 },
  { command: "# My portfolio\nA collection of things I've built.\n\nVisit /work to see the projects.\n", delay: 2200 },
  { command: "$ ls -la public/", delay: 500 },
  { command: "total 48\ndrwxr-xr-x   4 user  staff   128 Dec 11 10:00 .\n-rw-r--r--  1 user  staff  1.2k Dec 11 09:55 icon.jpg\n-rw-r--r--  1 user  staff   4.5k Dec 11 09:50 globals.css\n", delay: 1800 },
  { command: "$ echo 'Happy coding!'", delay: 400 },
  { command: "Happy coding!", delay: 800 },
];

interface TypingTerminalProps {
  onComplete?: () => void;
}

export function ReadingTerminal({ onComplete }: TypingTerminalProps) {
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [currentLine, setCurrentLine] = useState("");
  const [commandIndex, setCommandIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [showCursor, setShowCursor] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Audio for typing sounds
  useEffect(() => {
    const audio = new Audio();
    audio.src = "/sounds/typing.mp3";
    audio.volume = 0.3;
    audio.preload = "auto";
    audioRef.current = audio;
  }, []);

  // Cursor blinking
  useEffect(() => {
    const interval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [displayedLines, currentLine]);

  const playKeySound = () => {
    if (audioRef.current && Math.random() > 0.3) {
      try {
        // Clone to allow overlapping sounds
        const sound = audioRef.current.cloneNode() as HTMLAudioElement;
        sound.volume = 0.2 + Math.random() * 0.2;
        sound.play().catch(() => {});
      } catch {
        // Ignore audio errors (user disabled, etc)
      }
    }
  };

  useEffect(() => {
    if (commandIndex >= commands.length) {
      onComplete?.();
      return;
    }

    const cmd = commands[commandIndex];
    if (!cmd) return;
    
    const { command, delay } = cmd;

    let charIndex = 0;
    let currentLineChar = "";

    const typeChar = () => {
      if (charIndex < command.length) {
        const char = command[charIndex];
        if (char === "\n") {
          // New line
          setDisplayedLines((prev) => [...prev, currentLineChar]);
          setCurrentLine("");
          charIndex++;
          setTimeout(typeChar, 10);
        } else {
          setCurrentLine((prev) => prev + char);
          playKeySound();
          charIndex++;
          setTimeout(typeChar, 25 + Math.random() * 15);
        }
      } else {
        // Command complete
        setDisplayedLines((prev) => [...prev, currentLineChar || "$ " + command.replace(/\n/g, "\n$ ")]);
        setCurrentLine("");
        setIsTyping(false);

        // Show output after brief pause
        setTimeout(() => {
          setCommandIndex((prev) => prev + 1);
        }, delay);
      }
    };

    setIsTyping(true);
    typeChar();
  }, [commandIndex, onComplete]);

  return (
    <div
      ref={containerRef}
      className="bg-deep/30 rounded-lg p-4 font-mono text-[12px] text-star overflow-y-auto max-h-96"
      style={{
        scrollbarWidth: "thin",
        scrollbarColor: "#6b7280 #111827",
      }}
    >
      <div className="whitespace-pre-wrap">
        {displayedLines.map((line, i) => (
          <div key={i} className="leading-tight">
            {line}
          </div>
        ))}
      </div>
      {isTyping && (
        <span className="opacity-70">
          $ {currentLine}
          {showCursor && <span className="animate-pulse">|</span>}
        </span>
      )}
    </div>
  );
}