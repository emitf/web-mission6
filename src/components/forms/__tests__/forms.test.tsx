// The forms, as a user uses them: typing, clicking, reading what appears.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithQuery, router } from "@/test/render";
import { AddAccountForm } from "../AccountForms";
import IouForm from "../IouForm";

// What my API answers, decided by each test
const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  router.refresh.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

describe("Add account form", () => {
  it("an empty form shows every error at once and sends nothing", async () => {
    const user = userEvent.setup();
    renderWithQuery(<AddAccountForm onDone={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: /add account/i }));

    expect(await screen.findAllByRole("alert")).toHaveLength(2); // name and balance
    expect(screen.getByLabelText(/name/i)).toHaveAttribute("aria-invalid", "true");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the Spanish number as a real number and refreshes the page", async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    fetchMock.mockResolvedValue(Response.json({ slug: "holiday" }, { status: 201 }));
    renderWithQuery(<AddAccountForm onDone={onDone} />);

    await user.type(screen.getByLabelText(/name/i), "Holiday");
    await user.type(screen.getByLabelText(/balance/i), "1.607,65");
    await user.click(screen.getByRole("button", { name: /add account/i }));

    await vi.waitFor(() => expect(onDone).toHaveBeenCalledWith("Account added"));
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/accounts");
    expect(JSON.parse(options.body)).toMatchObject({ name: "Holiday", balance: 1607.65 });
    expect(router.refresh).toHaveBeenCalled();
  });

  it("shows the API's 409 under the name field", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue(
      Response.json(
        { error: "You already have an account with this name", fields: { name: ["You already have an account with this name"] } },
        { status: 409 },
      ),
    );
    renderWithQuery(<AddAccountForm onDone={vi.fn()} />);

    await user.type(screen.getByLabelText(/name/i), "Savings");
    await user.type(screen.getByLabelText(/balance/i), "10");
    await user.click(screen.getByRole("button", { name: /add account/i }));

    expect(await screen.findByText("You already have an account with this name")).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveAttribute("aria-invalid", "true");
    expect(router.refresh).not.toHaveBeenCalled();
  });

  it("says so when the server can't be reached", async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    renderWithQuery(<AddAccountForm onDone={vi.fn()} />);

    await user.type(screen.getByLabelText(/name/i), "Holiday");
    await user.type(screen.getByLabelText(/balance/i), "10");
    await user.click(screen.getByRole("button", { name: /add account/i }));

    expect(await screen.findByText(/can.t reach the server/i)).toBeInTheDocument();
  });
});

describe("IOU form", () => {
  it("won't save an IOU due before the day it was lent", async () => {
    const user = userEvent.setup();
    renderWithQuery(<IouForm onDone={vi.fn()} />);

    await user.type(screen.getByLabelText(/person/i), "Ana");
    await user.type(screen.getByLabelText(/amount/i), "12,50");
    await user.clear(screen.getByLabelText(/date lent/i));
    await user.type(screen.getByLabelText(/date lent/i), "2026-12-10");
    await user.clear(screen.getByLabelText(/due date/i));
    await user.type(screen.getByLabelText(/due date/i), "2026-12-01");
    await user.click(screen.getByRole("button", { name: /add iou/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/due/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
