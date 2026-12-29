import crypto from "crypto";
import { hmacSha256Hex, timingSafeEqualHex } from "./crypto";

export type PaymentMode = "DISABLED" | "SANDBOX" | "RAZORPAY";

export interface CreateOrderInput {
  amountPaise: number;
  currency: "INR";
  receipt: string;
  notes?: Record<string, string>;
}

export interface CreatedOrder {
  provider: "SANDBOX" | "RAZORPAY";
  mode: "SANDBOX" | "LIVE";
  providerOrderId: string;
  publicKeyId: string | null;
}

function getSandboxSecret(): string {
  return process.env.APP_ENCRYPTION_KEY || "nyay-dwaar-sandbox-webhook-only";
}

export async function createPaymentOrder(mode: PaymentMode, input: CreateOrderInput): Promise<CreatedOrder> {
  if (mode === "DISABLED") {
    throw new Error("Online consultation payments are currently disabled pending commercial approval.");
  }

  if (mode === "SANDBOX") {
    const providerOrderId = `order_sbx_${crypto.randomBytes(8).toString("hex")}`;
    return {
      provider: "SANDBOX",
      mode: "SANDBOX",
      providerOrderId,
      publicKeyId: "sandbox_test_key",
    };
  }

  // Razorpay server-side order creation (only active when credentials are provided)
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured in server environment variables.");
  }

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const resp = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: input.currency,
      receipt: input.receipt,
      notes: input.notes ?? {},
    }),
  });

  if (!resp.ok) {
    throw new Error(`Payment provider order creation failed (HTTP ${resp.status}).`);
  }
  const data = (await resp.json()) as { id: string };
  return {
    provider: "RAZORPAY",
    mode: keyId.startsWith("rzp_test_") ? "SANDBOX" : "LIVE",
    providerOrderId: data.id,
    publicKeyId: keyId,
  };
}

export function verifyCheckoutSignature(params: {
  provider: "SANDBOX" | "RAZORPAY";
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}): boolean {
  const secret =
    params.provider === "SANDBOX"
      ? getSandboxSecret()
      : process.env.RAZORPAY_KEY_SECRET ?? "";
  if (!secret) return false;
  const expected = hmacSha256Hex(`${params.providerOrderId}|${params.providerPaymentId}`, secret);
  return timingSafeEqualHex(expected, params.signature);
}

export function signSandboxCheckout(providerOrderId: string, providerPaymentId: string): string {
  return hmacSha256Hex(`${providerOrderId}|${providerPaymentId}`, getSandboxSecret());
}

export function verifyWebhookSignature(provider: "SANDBOX" | "RAZORPAY", rawBody: string, headerSignature: string): boolean {
  const secret =
    provider === "SANDBOX"
      ? getSandboxSecret()
      : process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  if (!secret || !headerSignature) return false;
  const expected = hmacSha256Hex(rawBody, secret);
  return timingSafeEqualHex(expected, headerSignature);
}

export function signSandboxWebhook(rawBody: string): string {
  return hmacSha256Hex(rawBody, getSandboxSecret());
}
