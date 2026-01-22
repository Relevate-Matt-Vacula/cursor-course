"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowUp } from "lucide-react";

interface ChatInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput("");
    }
  };

  return (
    <div className="bg-white border-t border-gray-200 px-4 py-3">
      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto flex gap-2 items-center"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message ChatGPT..."
          disabled={disabled}
          className="flex-1 rounded-full bg-gray-50 border-gray-200"
        />
        <Button
          type="submit"
          size="icon"
          disabled={disabled || !input.trim()}
          className="rounded-full bg-black hover:bg-gray-800"
        >
          <ArrowUp className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}


