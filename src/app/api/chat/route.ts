import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { geminiPro } from "@/lib/gemini";
import { generateEmbedding, findSimilarPosts } from "@/lib/embeddings";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { messages, postId } = await req.json() as {
      messages: Array<{ role: string; content: string }>;
      postId?: string;
    };

    if (!messages?.length) return NextResponse.json({ error: "No messages" }, { status: 400 });

    const lastUserMessage = [...messages].reverse().find(m => m.role === "user");
    if (!lastUserMessage) return NextResponse.json({ error: "No user message" }, { status: 400 });

    let contextText = "";
    try {
      const queryVector = await generateEmbedding(lastUserMessage.content);
      const similar = await findSimilarPosts(queryVector, 5);
      contextText = similar.map(p => `**${p.title}** (/${p.slug}): ${p.excerpt}`).join("\n\n");
    } catch {
      contextText = "No context available.";
    }

    let currentPostTitle = "";
    if (postId) {
      const post = await prisma.post.findUnique({ where: { id: postId }, select: { title: true } });
      currentPostTitle = post?.title || "";
    }

    const systemPrompt = `You are EduHub's AI assistant. You help students and learners find relevant educational content, study programs, jobs, and opportunities. You are friendly, knowledgeable, and concise.

Use ONLY the following retrieved context to answer the user's question. If the answer is not in the context, say "I don't have specific information about that, but I can help you explore our content."

Context:
${contextText}

${currentPostTitle ? `Current post the user is reading: ${currentPostTitle}` : ""}`;

    const chat = geminiPro.startChat({
      history: messages.slice(0, -1).map(m => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      })),
    });

    const result = await chat.sendMessageStream([
      { text: systemPrompt + "\n\nUser: " + lastUserMessage.content },
    ]);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) controller.enqueue(encoder.encode(text));
          }
        } catch (e) {
          console.error("Stream error:", e);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" },
    });
  } catch (error) {
    console.error("POST /api/chat error:", error);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}
