"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "@/components/Message";
import type { Message as MessageType } from "@/types/chat";

interface ChatContainerProps {
  messages: MessageType[];
}

export function ChatContainer({ messages }: ChatContainerProps) {
  const isEmpty = messages.length === 0;

  return (
    <ScrollArea className="flex-1 bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-6">
        {isEmpty ? (
          <div className="flex justify-center pt-8">
            <div className="bg-white border border-gray-200 rounded-2xl px-4 py-2">
              <p className="text-sm text-gray-500">
                Try asking a question to get started!
              </p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <Message key={message.id} message={message} />
          ))
        )}
      </div>
    </ScrollArea>
  );
}


