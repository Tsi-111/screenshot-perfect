import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { Route } from "@/routes/index";

vi.mock("@/components/offline-provider", () => ({
  OfflineProvider: ({ children }: { children: ReactNode }) => children,
  useOffline: () => ({ saveCase: vi.fn() }),
}));
afterEach(cleanup);

function unlock() {
  for (const key of "1234=") fireEvent.keyDown(window, { key });
}

describe("Safe Mode", () => {
  it.each(["Escape", "button"])("returns to zero and resets active report inputs using %s", (method) => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component missing");
    render(<Component />);
    unlock();
    fireEvent.click(screen.getByRole("button", { name: "Yes, I am safe" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Medical" }));
    if (method === "Escape") fireEvent.keyDown(window, { key: "Escape" });
    else fireEvent.click(screen.getByRole("button", { name: "Safe Mode" }));
    expect(screen.getByTestId("calculator-display")).toHaveTextContent("0");
    expect(screen.queryByRole("checkbox", { name: "Medical" })).not.toBeInTheDocument();
    unlock();
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Yes, I am safe" })).toHaveAttribute("aria-pressed", "false");
  });
});