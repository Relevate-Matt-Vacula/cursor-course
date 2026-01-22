"use client";

import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

interface ChatHeaderProps {
  onNewChat: () => void;
}

export function ChatHeader({ onNewChat }: ChatHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-black rounded-sm flex items-center justify-center">
          <MessageSquare className="w-5 h-5 text-white" />
        </div>
        <span className="font-semibold text-lg">ChatGPT</span>
      </div>
      <Button variant="outline" onClick={onNewChat}>
        New Chat
      </Button>
    </header>
  );
}


