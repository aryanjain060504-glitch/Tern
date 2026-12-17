import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

const replaceMock = vi.fn();
const pushMock = vi.fn();
let currentParams: Record<string, string> = {};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: pushMock }),
  usePathname: () => "/dashboard",
  useSearchParams: () => new URLSearchParams(),
  useParams: () => currentParams,
}));

import { Providers } from "@/components/Providers";
import { apiClient, safeHref, setToken } from "@/lib/api";
import LoginPage from "@/app/login/page";
import SignupPage from "@/app/signup/page";
import DashboardHomePage from "@/app/dashboard/page";
import ApprovalsPage from "@/app/dashboard/approvals/page";
import TaskDetailPage from "@/app/dashboard/tasks/[id]/page";

function renderWithProviders(ui: React.ReactNode) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <Providers>{ui}</Providers>
    </QueryClientProvider>
  );
}

describe("Tern.ai frontend", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    replaceMock.mockReset();
    pushMock.mockReset();
    currentParams = {};
  });

  it("redirects logged-out user to /login and logs in cleanly", async () => {
    renderWithProviders(<DashboardHomePage />);
    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/login");
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ access_token: "jwt-abc", token_type: "bearer" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    renderWithProviders(<LoginPage />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "user@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password1234" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(window.sessionStorage.getItem("tern_token")).toBe("jwt-abc");
      expect(replaceMock).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("registers a new user on /signup and redirects to /dashboard", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: "u1",
          email: "new@example.com",
          access_token: "jwt-new",
          token_type: "bearer",
        }),
        { status: 201, headers: { "Content-Type": "application/json" } }
      )
    );

    renderWithProviders(<SignupPage />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "new@example.com" } });
    fireEvent.change(screen.getByLabelText("Password (10–128 characters)"), {
      target: { value: "password1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(window.sessionStorage.getItem("tern_token")).toBe("jwt-new");
      expect(replaceMock).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("requires confirmation before approving an action", async () => {
    setToken("jwt-abc");
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: "act1",
              user_id: "u1",
              type: "form_submit",
              summary: "Submit contact form",
              screenshot_path: null,
              result_screenshot_path: null,
              status: "pending",
              created_at: "2026-12-14T10:00:00Z",
              expires_at: "2099-12-14T11:00:00Z",
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "act1",
            user_id: "u1",
            type: "form_submit",
            summary: "Submit contact form",
            screenshot_path: null,
            result_screenshot_path: null,
            status: "approved",
            created_at: "2026-12-14T10:00:00Z",
            expires_at: "2099-12-14T11:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } })
      );

    renderWithProviders(<ApprovalsPage />);

    const approveBtn = await screen.findByRole("button", { name: "Approve" });
    fireEvent.click(approveBtn);

    // Confirmation dialog opens; approve API not called yet.
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Yes, approve" }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("/actions/act1/approve"),
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  it("stops polling once a task reaches completed status", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    setToken("jwt-abc");
    currentParams = { id: "task-123" };

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "task-123",
            goal: "Check price",
            status: "pending",
            user_id: "u1",
            created_at: "2026-12-14T10:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "task-123",
            goal: "Check price",
            status: "completed",
            user_id: "u1",
            created_at: "2026-12-14T10:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    renderWithProviders(<TaskDetailPage />);

    await screen.findByText("pending");
    await vi.advanceTimersByTimeAsync(3100);
    await screen.findByText("completed");

    const callsAfterComplete = fetchMock.mock.calls.length;
    await vi.advanceTimersByTimeAsync(9000);
    expect(fetchMock.mock.calls.length).toBe(callsAfterComplete);
    vi.useRealTimers();
  });

  it("shows waking-up banner and retries when the server is sleeping", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: "ok", database: "connected" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    renderWithProviders(<div>App</div>);
    const promise = apiClient.health();

    await screen.findByText("Waking up the server, this can take about a minute");
    await vi.advanceTimersByTimeAsync(1600);
    const res = await promise;
    expect(res.database).toBe("connected");
    vi.useRealTimers();
  });

  it("blocks unsafe URL schemes in safeHref", () => {
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,<script>")).toBeNull();
    expect(safeHref("file:///etc/passwd")).toBeNull();
    expect(safeHref("https://example.com")).toBe("https://example.com");
  });
});
