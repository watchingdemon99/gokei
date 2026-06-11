import { env } from "../../config/env.js";
import { HttpAIProvider } from "./http.provider.js";
import { MockAIProvider } from "./mock.provider.js";
import type { AIProvider } from "./ai-provider.js";

export const makeAIProvider = (): AIProvider => {
  if (env.AI_PROVIDER === "mock") return new MockAIProvider();
  return new HttpAIProvider(env.AI_PROVIDER);
};
