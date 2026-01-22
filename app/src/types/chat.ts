export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  type: "text" | "image";
  imageUrl?: string;
}

export interface ChatSession {
  id: string;
  messages: Message[];
}


