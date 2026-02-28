import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import Index from "./Index";

// framer-motion AnimatePresence doesn't work in jsdom; passthrough mock
vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  motion: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

vi.mock("@/hooks/useRealtimeSubscriptions", () => ({
  useRealtimeSubscriptions: vi.fn(),
  useRefreshOnFocus: vi.fn(),
}));

vi.mock("@/lib/featureFlags", () => ({
  isFeatureEnabled: () => true,
}));

vi.mock("@/components/layout/Sidebar", () => ({
  Sidebar: ({ onTabChange }: { onTabChange: (tab: string) => void }) => (
    <div>
      <button onClick={() => onTabChange("expenses")}>Sidebar expenses</button>
      <button onClick={() => onTabChange("trends")}>Sidebar trends</button>
    </div>
  ),
}));

vi.mock("@/components/layout/BottomNav", () => ({
  BottomNav: ({
    isHidden,
    onTabChange,
  }: {
    isHidden: boolean;
    onTabChange: (tab: string) => void;
  }) => (
    <div data-testid="bottom-nav" data-hidden={String(isHidden)}>
      <button onClick={() => onTabChange("buckets")}>Bottom buckets</button>
    </div>
  ),
}));

vi.mock("@/pages/ExpensesPage", () => ({
  ExpensesPage: ({
    onModalStateChange,
  }: {
    onModalStateChange?: (open: boolean) => void;
  }) => (
    <div>
      <p>Expenses page</p>
      <button onClick={() => onModalStateChange?.(true)}>Open modal</button>
    </div>
  ),
}));

vi.mock("@/pages/BucketsPage", () => ({
  BucketsPage: () => <p>Buckets page</p>,
}));

vi.mock("@/pages/TrendsPage", () => ({
  TrendsPage: () => <p>Trends page</p>,
}));

vi.mock("@/pages/NetworkPage", () => ({
  NetworkPage: () => <p>Network page</p>,
}));

vi.mock("@/pages/SettingsPage", () => ({
  SettingsPage: () => <p>Settings page</p>,
}));

describe("Index", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("loads stored tab from localStorage", () => {
    window.localStorage.setItem("wdmyg-active-tab", "trends");
    render(<Index />);
    expect(screen.getByText("Trends page")).toBeInTheDocument();
  });

  it("supports keyboard tab switching", () => {
    render(<Index />);
    expect(screen.getByText("Expenses page")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowRight", altKey: true });
    expect(screen.getByText("Buckets page")).toBeInTheDocument();
  });

  it("hides bottom nav while modal is open", () => {
    render(<Index />);
    expect(screen.getByTestId("bottom-nav")).toHaveAttribute("data-hidden", "false");

    fireEvent.click(screen.getByRole("button", { name: "Open modal" }));
    expect(screen.getByTestId("bottom-nav")).toHaveAttribute("data-hidden", "true");
  });
});

