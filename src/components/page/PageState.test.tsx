import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PageState } from "./PageState";

describe("PageState", () => {
  it("renders loading copy", () => {
    render(
      <PageState
        variant="loading"
        title="Loading data"
        description="Please wait"
      />,
    );

    expect(screen.getByText("Loading data")).toBeInTheDocument();
    expect(screen.getByText("Please wait")).toBeInTheDocument();
  });

  it("runs action handler for empty state", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();

    render(
      <PageState
        variant="empty"
        title="Nothing here"
        actionLabel="Create one"
        onAction={onAction}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Create one" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
