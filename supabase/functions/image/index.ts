// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import OpenAI from "openai";
import { corsHeaders, handleCors } from "../_lib/cors.ts";

console.log("Image generation function loaded!");

Deno.serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    // Validate request method
    if (req.method !== "POST") {
      throw new Error(`Method ${req.method} not allowed`);
    }

    // Parse request body
    const body = await req.json();
    const { prompt, size = "1024x1024", quality = "auto" } = body;

    if (!prompt || typeof prompt !== "string") {
      throw new Error("Prompt is required and must be a string");
    }

    // Get OpenAI API key from environment
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    // Initialize OpenAI client
    const openai = new OpenAI({ apiKey });

    console.log(`Generating image with prompt: "${prompt.substring(0, 50)}..."`);

    // Generate image using gpt-image-1
    const result = await openai.images.generate({
      model: "gpt-image-1",
      prompt: prompt,
      size: size as "1024x1024" | "1536x1024" | "1024x1536",
      quality: quality as "low" | "medium" | "high" | "auto",
      n: 1,
    });

    // Get base64 image data
    const imageBase64 = result.data[0]?.b64_json;

    if (!imageBase64) {
      throw new Error("No image data returned from OpenAI");
    }

    // Return the base64 image data
    return new Response(
      JSON.stringify({
        success: true,
        image: imageBase64,
        prompt: prompt,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Image generation error:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(
      JSON.stringify({ error: errorMessage, success: false }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

/* To invoke locally:

  1. Run `npx supabase functions serve --env-file ./supabase/.env.local`
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/image' \
    --header 'Content-Type: application/json' \
    --data '{"prompt":"A cute baby otter playing with a ball"}'

  Note: Image generation can take up to 2 minutes for complex prompts.

*/
