export type TabRoute = "index" | "missions" | "rewards" | "wallet" | "settings";

export interface TabConfig {
  name: TabRoute;
  title: string;
}
