import { aiMealPlanResponseSchema, type HouseholdSettings, type IngredientQuantity } from "@smart-meals/shared";
import { env } from "../../config/env.js";
import { HttpError } from "../../utils/http-error.js";
import type { AIProvider } from "./ai-provider.js";
import { extractJson } from "./json.js";
import { buildMealPlanPrompt } from "./prompt-builder.js";

type ProviderKind = "openai" | "qwen" | "deepseek" | "ollama";

const endpoints: Record<Exclude<ProviderKind, "ollama">, { url: string; model: string; key?: string }> = {
  openai: { url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini", key: env.OPENAI_API_KEY },
  qwen: { url: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", model: "qwen-plus", key: env.QWEN_API_KEY },
  deepseek: { url: "https://api.deepseek.com/chat/completions", model: "deepseek-chat", key: env.DEEPSEEK_API_KEY }
};

export class HttpAIProvider implements AIProvider {
  constructor(private readonly kind: ProviderKind) {}

  async generateMealPlan(input: { household: HouseholdSettings; inventory: IngredientQuantity[]; startDate: string }) {
    const prompt = buildMealPlanPrompt(input);
    const content = this.kind === "ollama" ? await this.callOllama(prompt) : await this.callOpenAICompatible(prompt);
    return aiMealPlanResponseSchema.parse(JSON.parse(extractJson(content)));
  }

  async generateGroceryList(input: { mealPlan: Awaited<ReturnType<AIProvider["generateMealPlan"]>>["mealPlan"]; inventory: IngredientQuantity[] }) {
    const merged = new Map<string, IngredientQuantity>();
    for (const item of input.mealPlan.flatMap((day) => [...day.lunch.ingredients, ...day.dinner.ingredients])) {
      const key = `${item.ingredientName}:${item.unit}`;
      const existing = merged.get(key);
      merged.set(key, existing ? { ...existing, quantity: existing.quantity + item.quantity } : item);
    }
    return [...merged.values()];
  }

  async suggestSubstitutions(input: { ingredientName: string }) {
    const prompt = `Suggest 5 Indian cooking substitutions for ${input.ingredientName}. Return JSON array of strings only.`;
    const content = this.kind === "ollama" ? await this.callOllama(prompt) : await this.callOpenAICompatible(prompt);
    const normalized = content.trim().startsWith("[") ? `{"items":${content.trim()}}` : extractJson(content);
    const parsed = JSON.parse(normalized) as { items?: string[] };
    return parsed.items ?? [];
  }

  private async callOpenAICompatible(prompt: string) {
    const config = endpoints[this.kind as Exclude<ProviderKind, "ollama">];
    if (!config.key) throw new HttpError(500, `${this.kind} API key is not configured`, "AI_KEY_MISSING");
    const response = await fetch(config.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.key}` },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are an expert Indian nutritionist and grocery optimization planner." },
          { role: "user", content: prompt }
        ]
      })
    });
    if (!response.ok) throw new HttpError(502, `AI provider failed with ${response.status}`, "AI_PROVIDER_ERROR");
    const data = (await response.json()) as { choices: Array<{ message: { content: string } }> };
    return data.choices[0]?.message.content ?? "{}";
  }

  private async callOllama(prompt: string) {
    const response = await fetch(`${env.OLLAMA_BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: env.OLLAMA_MODEL, prompt, stream: false, format: "json" })
    });
    if (!response.ok) throw new HttpError(502, `Ollama failed with ${response.status}`, "AI_PROVIDER_ERROR");
    const data = (await response.json()) as { response: string };
    return data.response;
  }
}
