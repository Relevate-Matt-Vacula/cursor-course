// Supabase Edge Function URL and auth
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

// Common headers for Supabase Edge Functions
function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  // Add authorization if anon key is available
  if (SUPABASE_ANON_KEY) {
    headers["Authorization"] = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  
  return headers;
}

/**
 * Send a chat message and stream the response
 * @param messages - Array of chat messages for context
 * @param onChunk - Callback for each streamed chunk
 * @param onComplete - Callback when streaming is complete
 * @param onError - Callback for errors
 */
export async function sendChatMessage(
  messages: ChatMessage[],
  onChunk: (content: string) => void,
  onComplete: () => void,
  onError: (error: string) => void
): Promise<void> {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/chat`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error: ${response.status}`);
    }

    if (!response.body) {
      throw new Error("No response body");
    }

    // Read the streaming response
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        onComplete();
        break;
      }

      // Decode the chunk
      const chunk = decoder.decode(value, { stream: true });
      
      // Parse SSE format: "data: {...}\n\n"
      const lines = chunk.split("\n");
      
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6); // Remove "data: " prefix
          
          if (data === "[DONE]") {
            onComplete();
            return;
          }
          
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              onChunk(parsed.content);
            }
          } catch {
            // Skip invalid JSON (might be partial)
          }
        }
      }
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    onError(errorMessage);
  }
}

/**
 * Generate an image from a prompt
 * @param prompt - The image generation prompt
 * @returns Base64 image data
 */
export async function generateImage(
  prompt: string
): Promise<{ success: boolean; image?: string; error?: string }> {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/image`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ prompt }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || `HTTP error: ${response.status}`);
    }

    return {
      success: true,
      image: data.image,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    return {
      success: false,
      error: errorMessage,
    };
  }
}
