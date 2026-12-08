import { readFile } from "node:fs/promises";
import { validateAlertDeliveryReceipt } from "../../src/features/comms/alert-delivery.ts";

const paths = process.argv.slice(2);
if (paths.length !== 2) {
  process.stderr.write("Usage: node scripts/comms/verify-alert-receipt.mjs protected-attempt.json provider-readback.json\n");
  process.exitCode = 1;
} else {
  try {
    const [attempt, receipt] = await Promise.all(paths.map(async (file) => JSON.parse(await readFile(file, "utf8"))));
    const result = validateAlertDeliveryReceipt(attempt, receipt);
    const status = result.valid ? receipt.providerStatus : "invalid";
    process.stdout.write(JSON.stringify({ status, ...result }) + "\n");
    process.exitCode = result.deliveryVerified ? 0 : result.valid ? 2 : 1;
  } catch {
    process.stdout.write(JSON.stringify({ status: "invalid", valid: false, deliveryVerified: false, errors: ["invalid_input_file"] }) + "\n");
    process.exitCode = 1;
  }
}
