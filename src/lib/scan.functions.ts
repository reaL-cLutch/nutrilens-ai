import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const VISION_MODEL = "google/gemini-2.5-pro";
const ANALYZER_MODEL = "google/gemini-2.5-pro";

const extractorTool = {
  type: "function" as const,
  function: {
    name: "extract_label",
    description: "Extract product info from packaged-food label images.",
    parameters: {
      type: "object",
      properties: {
        needs_retake: { type: "boolean" },
        retake_reason: { type: "string" },
        product_name: { type: "string" },
        brand: { type: "string" },
        serving_size: { type: "string" },
        nutrition: {
          type: "object",
          description: "Per-serving values where possible. Numeric grams unless noted.",
          properties: {
            calories: { type: "number" },
            total_fat_g: { type: "number" },
            saturated_fat_g: { type: "number" },
            trans_fat_g: { type: "number" },
            carbs_g: { type: "number" },
            sugar_g: { type: "number" },
            added_sugar_g: { type: "number" },
            fiber_g: { type: "number" },
            protein_g: { type: "number" },
            sodium_mg: { type: "number" },
          },
        },
        ingredients: {
          type: "array",
          items: { type: "string" },
          description: "Ordered list of ingredients exactly as printed.",
        },
        front_claims: {
          type: "array",
          items: { type: "string" },
          description: "Front-of-pack marketing claims (e.g. 'sugar-free', 'natural').",
        },
      },
      required: ["needs_retake"],
      additionalProperties: false,
    },
  },
};

const analyzerTool = {
  type: "function" as const,
  function: {
    name: "analyze_product",
    description: "Rate the product and produce plain-language + personalized analysis.",
    parameters: {
      type: "object",
      properties: {
        rating_stars: { type: "number", description: "0 to 5, can be half." },
        rating_tier: { type: "string", enum: ["excellent", "good", "moderate", "poor", "dangerous"] },
        summary: { type: "string", description: "One-sentence verdict." },
        good: { type: "array", items: { type: "string" } },
        bad: { type: "array", items: { type: "string" } },
        hidden: { type: "array", items: { type: "string" }, description: "Hidden concerns most people miss." },
        marketing_traps: { type: "array", items: { type: "string" } },
        ingredient_flags: {
          type: "array",
          items: {
            type: "object",
            properties: {
              ingredient: { type: "string" },
              risk: { type: "string", enum: ["safe", "caution", "avoid"] },
              why: { type: "string" },
            },
            required: ["ingredient", "risk", "why"],
            additionalProperties: false,
          },
        },
        ultra_processed_score: { type: "number", description: "0 (whole food) to 10 (ultra-processed)." },
        daily_recommendation: { type: "string" },
        personalized: {
          type: "object",
          properties: {
            compatibility_pct: { type: "number" },
            verdict: { type: "string", enum: ["enjoy", "ok_sometimes", "limit", "avoid"] },
            headline: { type: "string", description: "One-line personal verdict referencing the user's profile." },
            reasons: { type: "array", items: { type: "string" } },
            who_should_avoid: { type: "array", items: { type: "string" } },
          },
          required: ["compatibility_pct", "verdict", "headline", "reasons"],
          additionalProperties: false,
        },
      },
      required: ["rating_stars", "rating_tier", "summary", "good", "bad", "ingredient_flags", "personalized"],
      additionalProperties: false,
    },
  },
};

async function callGateway(body: Record<string, unknown>) {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("AI is not configured. LOVABLE_API_KEY missing.");
  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 429) throw new Error("AI is busy right now. Please try again in a moment.");
  if (res.status === 402) throw new Error("AI credits exhausted. Add funds in Settings → Workspace → Usage.");
  if (!res.ok) {
    const text = await res.text();
    console.error("AI gateway error", res.status, text);
    throw new Error(`AI request failed (${res.status}).`);
  }
  return res.json();
}

function parseToolCall(json: any): any {
  const msg = json?.choices?.[0]?.message;
  const call = msg?.tool_calls?.[0];
  if (!call?.function?.arguments) throw new Error("AI did not return structured data.");
  try {
    return JSON.parse(call.function.arguments);
  } catch {
    throw new Error("AI returned invalid structured data.");
  }
}

export const analyzeScan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { imagePaths: string[] }) =>
    z.object({ imagePaths: z.array(z.string().min(1)).min(1).max(5) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // 1. Get signed URLs + load image bytes -> base64 data URLs
    const signed = await Promise.all(
      data.imagePaths.map((p) =>
        supabase.storage.from("scan-images").createSignedUrl(p, 300),
      ),
    );
    const imageContents = await Promise.all(
      signed.map(async (s, i) => {
        if (!s.data?.signedUrl) throw new Error(`Could not access image ${i + 1}`);
        const r = await fetch(s.data.signedUrl);
        if (!r.ok) throw new Error(`Could not load image ${i + 1}`);
        const buf = await r.arrayBuffer();
        const b64 = Buffer.from(buf).toString("base64");
        const mime = r.headers.get("content-type") || "image/jpeg";
        return { type: "image_url" as const, image_url: { url: `data:${mime};base64,${b64}` } };
      }),
    );

    // 2. Vision extraction
    const extractorJson = await callGateway({
      model: VISION_MODEL,
      messages: [
        {
          role: "system",
          content:
            "You are a meticulous food-label OCR + parser. Extract exact text from packaged-food label photos. If images are blurry or critical info is missing, set needs_retake=true with a short reason.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Extract the product name, brand, full nutrition table, ingredient list (in order), and any front-of-pack marketing claims from these label photos." },
            ...imageContents,
          ],
        },
      ],
      tools: [extractorTool],
      tool_choice: { type: "function", function: { name: "extract_label" } },
    });
    const extracted = parseToolCall(extractorJson);

    if (extracted.needs_retake) {
      return { needsRetake: true as const, reason: extracted.retake_reason || "Image quality too low. Please retake with better lighting." };
    }

    // 3. Load profile
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();

    // 4. Analyzer
    const profileSummary = profile
      ? `User profile:
- Name: ${profile.full_name ?? "—"}
- Age: ${profile.age ?? "—"}, Sex: ${profile.sex ?? "—"}
- Height: ${profile.height_cm ?? "—"} cm, Weight: ${profile.weight_kg ?? "—"} kg
- Goal: ${profile.goal ?? "—"}; Activity: ${profile.activity_level ?? "—"}
- Diet: ${profile.diet ?? "—"}
- Conditions: ${(profile.conditions ?? []).join(", ") || "none"}
- Allergies: ${(profile.allergies ?? []).join(", ") || "none"}`
      : "User has not filled out a health profile yet — give a sensible general-population analysis.";

    const analyzerJson = await callGateway({
      model: ANALYZER_MODEL,
      messages: [
        {
          role: "system",
          content: `You are NutriLens AI — a nutritionist + ingredient detective. Combine WHO sugar/sodium/sat-fat guidelines, FDA labeling references, and Nutri-Score logic with reasoning.

Rules:
- Be honest, friendly, non-judgemental. No fear-mongering.
- Reference user's specific conditions/goals when scoring personalization.
- Flag ultra-processed ingredients, seed oils, artificial sweeteners, preservatives, food colorings, trans fats.
- Spot misleading front-of-pack claims vs the real ingredient list.
- Star rating: 5=whole-food clean, 4=good everyday, 3=ok occasional, 2=poor, 1=very poor, 0=dangerous.
- Tier matches stars roughly (excellent ≥4.5, good 3.5-4.5, moderate 2.5-3.5, poor 1.5-2.5, dangerous <1.5).
- compatibility_pct: 0–100 based specifically on this user's profile.`,
        },
        {
          role: "user",
          content: `Extracted product data:
${JSON.stringify(extracted, null, 2)}

${profileSummary}

Analyze and call the analyze_product tool.`,
        },
      ],
      tools: [analyzerTool],
      tool_choice: { type: "function", function: { name: "analyze_product" } },
    });
    const analysis = parseToolCall(analyzerJson);

    // 5. Save scan
    const { data: inserted, error: insErr } = await supabase
      .from("scans")
      .insert({
        user_id: userId,
        product_name: extracted.product_name ?? null,
        brand: extracted.brand ?? null,
        image_paths: data.imagePaths,
        parsed_nutrition: extracted.nutrition ?? null,
        parsed_ingredients: { list: extracted.ingredients ?? [], front_claims: extracted.front_claims ?? [], serving_size: extracted.serving_size ?? null },
        rating_stars: analysis.rating_stars,
        rating_tier: analysis.rating_tier,
        general_analysis: {
          summary: analysis.summary,
          good: analysis.good ?? [],
          bad: analysis.bad ?? [],
          hidden: analysis.hidden ?? [],
          marketing_traps: analysis.marketing_traps ?? [],
          ingredient_flags: analysis.ingredient_flags ?? [],
          ultra_processed_score: analysis.ultra_processed_score ?? null,
          daily_recommendation: analysis.daily_recommendation ?? null,
        },
        personalized: analysis.personalized ?? null,
      })
      .select("id")
      .single();

    if (insErr) throw new Error(insErr.message);
    return { needsRetake: false as const, scanId: inserted.id };
  });
