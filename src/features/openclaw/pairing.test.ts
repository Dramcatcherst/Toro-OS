import { afterEach, describe, expect, it, vi } from "vitest";

import {
  consumeOpenClawPairing,
  hashOpenClawPairingToken,
  issueOpenClawPairing,
  revokeOpenClawChannelIdentity,
} from "./pairing";

describe("OpenClaw pairing primitives", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("hashes the one-time token before persistence/consumption", () => {
    expect(hashOpenClawPairingToken("te1_" + "s".repeat(24), "h".repeat(48))).toMatch(
      /^[a-f0-9]{64}$/,
    );
    expect(hashOpenClawPairingToken("te1_" + "a".repeat(24), "h".repeat(48))).not.toBe(
      hashOpenClawPairingToken("te1_" + "b".repeat(24), "h".repeat(48)),
    );
  });

  it("matches the People v1 token hash without falling back to the old draft hash", () => {
    const secret = "h".repeat(48);
    expect(hashOpenClawPairingToken("te1_" + "t".repeat(24), secret)).toBe(
      "313e8c3038c8a29ada6f73f976816d2690e46af76a347362a92b8b6e28767c6b",
    );
    expect(() => hashOpenClawPairingToken("t".repeat(48), secret)).toThrow();
    expect(() => hashOpenClawPairingToken("te1_" + "t".repeat(24), "")).toThrow();
  });

  it("does not call the consume RPC for an old token or an unresolved sender", async () => {
    vi.stubEnv("TORO_CHANNEL_IDENTITY_HMAC_SECRET", "h".repeat(48));
    const rpc = vi.fn();
    for (const [token, subject] of [
      ["t".repeat(48), "15005550123"],
      ["te1_" + "t".repeat(24), "15005550123@lid"],
    ]) {
      await expect(consumeOpenClawPairing({
        token, identity: { channel: "whatsapp", connectionKey: "hotel-main", subject },
      }, { rpc } as never)).resolves.toEqual({ state: "invalid" });
    }
    expect(rpc).not.toHaveBeenCalled();
  });

  it("does not cancel a pending challenge if v1 issuance cannot succeed", async () => {
    const update = vi.fn();
    const insert = vi.fn();
    const lookup = (data: object[]) => {
      const query = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue({ data, error: null }),
      };
      return query;
    };
    const employeeId = "00000000-0000-4000-8000-000000000001";
    const client = {
      from: vi.fn((table: string) => table === "employees"
        ? lookup([{ id: employeeId, user_id: "synthetic-user" }])
        : { update, insert }),
      schema: vi.fn(() => ({ from: vi.fn(() => lookup([{ id: "synthetic-membership" }])) })),
    };
    const context = {
      mode: "organization", orgId: "synthetic-org", userId: "synthetic-manager",
      membership: { status: "active", roles: ["GERENCIA"] },
      canUseOrganizationData: true, requiresContextChoice: false,
    };
    const input = { employeeId, channel: "whatsapp", connectionKey: "hotel-main", confirmation: "PAIR_CHANNEL" };
    for (const [secret, token] of [
      ["", "te1_" + "t".repeat(24)],
      ["h".repeat(48), "t".repeat(48)],
    ]) {
      vi.stubEnv("TORO_CHANNEL_IDENTITY_HMAC_SECRET", secret);
      await expect(issueOpenClawPairing(input, {
        context: context as never, client: client as never, token,
      })).resolves.toMatchObject({ state: "unavailable" });
    }
    expect(update).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
  });

  it("requires a canonical employee id and valid channel before issuing", async () => {
    await expect(
      issueOpenClawPairing({
        employeeId: "Mauricio",
        channel: "whatsapp",
        connectionKey: "hotel-main",
      }),
    ).resolves.toMatchObject({
      state: "invalid",
    });

    await expect(
      issueOpenClawPairing({
        employeeId: "00000000-0000-4000-8000-000000000001",
        channel: "bad channel",
        connectionKey: "hotel-main",
      }),
    ).resolves.toMatchObject({
      state: "invalid",
    });
  });

  it("requires a canonical identity id before revocation", async () => {
    await expect(
      revokeOpenClawChannelIdentity({ identityId: "phone-number" }),
    ).resolves.toMatchObject({
      state: "invalid",
    });
  });

  it("consumes a one-time token only through the server RPC using hashed values", async () => {
    vi.stubEnv("TORO_CHANNEL_IDENTITY_HMAC_SECRET", "h".repeat(48));
    const rpc = vi.fn().mockResolvedValue({
      data: { status: "bound", identity_id: "private-id" },
      error: null,
    });

    const result = await consumeOpenClawPairing(
      {
        token: ("te1_" + "t".repeat(24)),
        identity: {
          channel: "WhatsApp",
          connectionKey: "hotel-main",
          subject: "15005550123",
        },
      },
      { rpc } as never,
    );

    expect(result).toEqual({ state: "bound" });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith(
      "consume_employee_channel_enrollment_v1",
      expect.objectContaining({
        p_token_hash: expect.stringMatching(/^[a-f0-9]{64}$/),
        p_subject_hash: expect.stringMatching(/^[a-f0-9]{64}$/),
        p_channel: "whatsapp",
        p_connection_key: "hotel-main",
      }),
    );

    const params = rpc.mock.calls[0]?.[1] as Record<string, unknown>;
    expect(JSON.stringify(params)).not.toContain("15005550123");
    expect(JSON.stringify(params)).not.toContain(("te1_" + "t".repeat(24)));
  });

  it("does not expose actor identifiers returned by the enrollment RPC", async () => {
    vi.stubEnv("TORO_CHANNEL_IDENTITY_HMAC_SECRET", "h".repeat(48));
    const rpc = vi.fn().mockResolvedValue({
      data: {
        status: "already_used",
        identity_id: "identity-private",
        employee_id: "employee-private",
        org_id: "org-private",
      },
      error: null,
    });

    await expect(
      consumeOpenClawPairing(
        {
          token: ("te1_" + "t".repeat(24)),
          identity: {
            channel: "whatsapp",
            connectionKey: "hotel-main",
            subject: "15005550124",
          },
        },
        { rpc } as never,
      ),
    ).resolves.toEqual({ state: "already_used" });
  });

  it("fails closed when channel hashing is not configured", async () => {
    vi.stubEnv("TORO_CHANNEL_IDENTITY_HMAC_SECRET", "");
    const rpc = vi.fn();

    await expect(
      consumeOpenClawPairing(
        {
          token: ("te1_" + "t".repeat(24)),
          identity: {
            channel: "whatsapp",
            connectionKey: "hotel-main",
            subject: "15005550125",
          },
        },
        { rpc } as never,
      ),
    ).resolves.toMatchObject({
      state: "unavailable",
    });

    expect(rpc).not.toHaveBeenCalled();
  });
});


