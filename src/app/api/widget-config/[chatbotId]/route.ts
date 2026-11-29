import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: { chatbotId: string } }
) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("chatbots")
    .select("name, welcome_message, primary_color, theme, position")
    .eq("id", params.chatbotId)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Chatbot not found" }, { status: 404 });
  }

  return NextResponse.json({
    name: data.name,
    welcome_message: data.welcome_message,
    primary_color: data.primary_color,
    theme: data.theme,
    position: data.position,
  });
}
