// Tests for the server wake-up screen.
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { ServerWakeGate } from "../../src/components/layout/ServerWakeGate";
import { COMMON_TEXT } from "../../src/constants/text/common.text";
import { renderWithProviders } from "../helpers/render";
import { server } from "../helpers/server";
import { API } from "../helpers/fixtures";

describe("ServerWakeGate", () => {
  it("shows the app once the server answers", async () => {
    renderWithProviders(<ServerWakeGate>App is here</ServerWakeGate>);
    expect(await screen.findByText("App is here")).toBeInTheDocument();
  });

  it("explains the wait when the server is slow", async () => {
    server.use(http.get(`${API}/health`, async () => {
      await delay("infinite");
      return HttpResponse.json({ ok: true });
    }));
    renderWithProviders(<ServerWakeGate>App is here</ServerWakeGate>);
    expect(await screen.findByText(COMMON_TEXT.serverWake.wakingTitle, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.queryByText("App is here")).not.toBeInTheDocument();
  });
});
