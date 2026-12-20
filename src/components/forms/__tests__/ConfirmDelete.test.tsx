// The delete button that asks first (from M4)
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ConfirmDelete from "../ConfirmDelete";

function setup() {
  const onConfirm = vi.fn();
  render(
    <ConfirmDelete question="Delete Main bank?" onConfirm={onConfirm} isPending={false}>
      Delete account
    </ConfirmDelete>,
  );
  return { user: userEvent.setup(), onConfirm };
}

describe("ConfirmDelete", () => {
  it("doesn't delete on the first click: it asks, with the focus on Cancel", async () => {
    const { user, onConfirm } = setup();
    await user.click(screen.getByRole("button", { name: "Delete account" }));

    expect(screen.getByText("Delete Main bank?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("pressing Enter by accident right after cancels instead of deleting", async () => {
    const { user, onConfirm } = setup();
    await user.click(screen.getByRole("button", { name: "Delete account" }));
    await user.keyboard("{Enter}");

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Delete account" })).toHaveFocus();
  });

  it("Escape closes the question", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Delete account" }));
    await user.keyboard("{Escape}");

    expect(screen.queryByText("Delete Main bank?")).not.toBeInTheDocument();
  });

  it("deletes only after 'Yes, delete'", async () => {
    const { user, onConfirm } = setup();
    await user.click(screen.getByRole("button", { name: "Delete account" }));
    await user.click(screen.getByRole("button", { name: "Yes, delete" }));

    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
