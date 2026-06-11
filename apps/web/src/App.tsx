import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  CalendarDays,
  ChefHat,
  ClipboardList,
  Home,
  Moon,
  Package,
  Plus,
  RefreshCcw,
  Settings,
  ShoppingBasket,
  Sun
} from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import type { AiMealPlanResponse } from "@smart-meals/shared";
import { Button } from "./components/ui/button";
import { Card } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { api } from "./lib/api";

type Page = "dashboard" | "planner" | "inventory" | "shopping" | "notifications" | "settings";
type InventoryItem = {
  id: string;
  quantity: number;
  unit: string;
  expiryDate?: string;
  ingredient: { name: string; category: string; isSpecial: boolean };
};
type NotificationItem = { id: string; type: string; message: string; createdAt: string; readAt?: string };
type ShoppingList = { id: string; items: Array<{ id: string; ingredientName: string; quantity: number; unit: string; category?: string; isSpecial: boolean; purchased: boolean }> } | null;

const navItems: Array<{ id: Page; label: string; icon: typeof Home }> = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "planner", label: "Weekly Planner", icon: CalendarDays },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "shopping", label: "Shopping List", icon: ShoppingBasket },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "settings", label: "Settings", icon: Settings }
];

export function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [dark, setDark] = useState(false);

  if (dark) document.documentElement.classList.add("dark");
  else document.documentElement.classList.remove("dark");

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-background p-4 lg:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <ChefHat size={22} />
          </div>
          <div>
            <h1 className="text-base font-semibold">Smart Indian Meal Planner</h1>
            <p className="text-xs text-muted-foreground">Public workspace</p>
          </div>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm ${page === item.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 flex min-h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur lg:px-8">
          <div className="flex gap-2 overflow-x-auto lg:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Button key={item.id} size="icon" variant={page === item.id ? "default" : "ghost"} onClick={() => setPage(item.id)} title={item.label}>
                  <Icon size={18} />
                </Button>
              );
            })}
          </div>
          <div className="hidden lg:block">
            <p className="text-sm text-muted-foreground">Household meal operations</p>
            <h2 className="text-xl font-semibold">{navItems.find((item) => item.id === page)?.label}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button size="icon" variant="outline" onClick={() => setDark((value) => !value)} title="Toggle dark mode">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
          </div>
        </header>
        <div className="p-4 lg:p-8">
          <Workspace page={page} />
        </div>
      </main>
    </div>
  );
}

function Workspace({ page }: { page: Page }) {
  const inventory = useQuery({ queryKey: ["inventory"], queryFn: () => api<InventoryItem[]>("/inventory") });
  const shopping = useQuery({ queryKey: ["shopping"], queryFn: () => api<ShoppingList>("/shopping-list") });
  const notifications = useQuery({ queryKey: ["notifications"], queryFn: () => api<NotificationItem[]>("/notifications") });
  const mealPlans = useQuery({ queryKey: ["meal-plans"], queryFn: () => api<Array<{ id: string; date: string; aiPayload: unknown }>>("/meal-plans") });

  if (page === "planner") return <Planner />;
  if (page === "inventory") return <Inventory items={inventory.data ?? []} />;
  if (page === "shopping") return <ShoppingListPage shopping={shopping.data ?? null} />;
  if (page === "notifications") return <Notifications items={notifications.data ?? []} />;
  if (page === "settings") return <SettingsPage />;

  const expiring = (inventory.data ?? []).filter((item) => item.expiryDate && new Date(item.expiryDate).getTime() - Date.now() < 3 * 24 * 60 * 60 * 1000);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Metric title="Inventory items" value={inventory.data?.length ?? 0} icon={Package} />
        <Metric title="Shopping items" value={shopping.data?.items.length ?? 0} icon={ShoppingBasket} />
        <Metric title="Unread alerts" value={notifications.data?.filter((item) => !item.readAt).length ?? 0} icon={Bell} />
        <Metric title="Expiring soon" value={expiring.length} icon={ClipboardList} />
      </div>
      <Card>
        <h3 className="mb-3 text-lg font-semibold">Current weekly plan</h3>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {(mealPlans.data ?? []).slice(0, 7).map((plan) => {
            const payload = plan.aiPayload as { lunch?: { name: string }; dinner?: { name: string } } | null;
            return (
              <div key={plan.id} className="rounded-md border border-border p-3">
                <p className="text-sm font-medium">{new Date(plan.date).toLocaleDateString()}</p>
                <p className="text-sm text-muted-foreground">Lunch: {payload?.lunch?.name ?? "Pending"}</p>
                <p className="text-sm text-muted-foreground">Dinner: {payload?.dinner?.name ?? "Pending"}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function Planner() {
  const queryClient = useQueryClient();
  const [result, setResult] = useState<AiMealPlanResponse | null>(null);
  const form = useForm({ defaultValues: { startDate: new Date().toISOString().slice(0, 10), householdSize: 2, dietPreference: "VEGETARIAN", region: "Indian", budgetLevel: "MEDIUM" } });
  const mutation = useMutation({
    mutationFn: (values: Record<string, unknown>) => api<AiMealPlanResponse>("/meal-plans/generate", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries();
    }
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
      <Card>
        <h3 className="mb-4 text-lg font-semibold">Generate plan</h3>
        <form className="space-y-3" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <Input type="date" {...form.register("startDate")} />
          <Input type="number" min={1} max={6} {...form.register("householdSize", { valueAsNumber: true })} />
          <select className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm" {...form.register("dietPreference")}>
            <option value="VEGETARIAN">Vegetarian</option>
            <option value="NON_VEGETARIAN">Non-vegetarian</option>
          </select>
          <select className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm" {...form.register("budgetLevel")}>
            <option value="LOW">Low budget</option>
            <option value="MEDIUM">Medium budget</option>
            <option value="HIGH">High budget</option>
          </select>
          <Button className="w-full" disabled={mutation.isPending}>
            <RefreshCcw size={16} />
            Generate
          </Button>
          {mutation.error && <p className="text-sm text-destructive">{mutation.error.message}</p>}
        </form>
      </Card>
      <div className="grid gap-3 md:grid-cols-2">
        {(result?.mealPlan ?? []).map((day) => (
          <Card key={day.date}>
            <p className="text-sm font-medium">{new Date(day.date).toLocaleDateString()}</p>
            <h4 className="mt-2 font-semibold">Lunch: {day.lunch.name}</h4>
            <p className="text-sm text-muted-foreground">{day.lunch.ingredients.map((item) => item.ingredientName).join(", ")}</p>
            <h4 className="mt-3 font-semibold">Dinner: {day.dinner.name}</h4>
            <p className="text-sm text-muted-foreground">{day.dinner.ingredients.map((item) => item.ingredientName).join(", ")}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Inventory({ items }: { items: InventoryItem[] }) {
  const queryClient = useQueryClient();
  const form = useForm({ defaultValues: { ingredientName: "", category: "Vegetables", quantity: 500, unit: "g", expiryDate: "", isSpecial: false } });
  const mutation = useMutation({
    mutationFn: (values: Record<string, unknown>) =>
      api("/inventory", { method: "POST", body: JSON.stringify({ ...values, expiryDate: values.expiryDate ? `${values.expiryDate}T00:00:00.000Z` : undefined }) }),
    onSuccess: () => {
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
    }
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
      <Card>
        <h3 className="mb-4 text-lg font-semibold">Add inventory</h3>
        <form className="space-y-3" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <Input placeholder="Ingredient" {...form.register("ingredientName")} />
          <Input placeholder="Category" {...form.register("category")} />
          <div className="grid grid-cols-2 gap-3">
            <Input type="number" min={0} {...form.register("quantity", { valueAsNumber: true })} />
            <Input placeholder="Unit" {...form.register("unit")} />
          </div>
          <Input type="date" {...form.register("expiryDate")} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...form.register("isSpecial")} /> Special ingredient
          </label>
          <Button className="w-full" disabled={mutation.isPending}>
            <Plus size={16} />
            Add
          </Button>
        </form>
      </Card>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-2">Ingredient</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Expiry</th>
                <th>Special</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-border">
                  <td className="py-3 font-medium capitalize">{item.ingredient.name}</td>
                  <td>{item.ingredient.category}</td>
                  <td>
                    {item.quantity} {item.unit}
                  </td>
                  <td>{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : "-"}</td>
                  <td>{item.ingredient.isSpecial ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function ShoppingListPage({ shopping }: { shopping: ShoppingList }) {
  return (
    <Card>
      <h3 className="mb-4 text-lg font-semibold">Latest shopping list</h3>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {(shopping?.items ?? []).map((item) => (
          <div key={item.id} className="rounded-md border border-border p-3">
            <p className="font-medium capitalize">{item.ingredientName}</p>
            <p className="text-sm text-muted-foreground">
              {item.quantity} {item.unit} {item.category ? `- ${item.category}` : ""}
            </p>
            {item.isSpecial && <p className="mt-2 text-sm text-accent">Special purchase</p>}
          </div>
        ))}
      </div>
    </Card>
  );
}

function Notifications({ items }: { items: NotificationItem[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id}>
          <p className="text-sm font-medium">{item.type.replaceAll("_", " ")}</p>
          <p className="text-sm text-muted-foreground">{item.message}</p>
        </Card>
      ))}
    </div>
  );
}

function SettingsPage() {
  return (
    <Card>
      <h3 className="mb-3 text-lg font-semibold">Provider settings</h3>
      <p className="max-w-2xl text-sm text-muted-foreground">
        Configure AI_PROVIDER and provider API keys in the API environment. Supported values are openai, qwen,
        deepseek, ollama, and mock.
      </p>
    </Card>
  );
}

function Metric({ title, value, icon: Icon }: { title: string; value: number; icon: typeof Home }) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        <Icon size={18} className="text-primary" />
      </div>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
    </Card>
  );
}
