import { showHUD } from "@raycast/api";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

async function run(cmd: string): Promise<string> {
  const { stdout } = await execAsync(cmd);
  return stdout.trim();
}

export default async function Command() {
  try {
    // Find the Dock's PID(s). Absolute paths because Raycast's runtime PATH is unset.
    const before = await run("/usr/bin/pgrep -x Dock");
    const pids = before.split(/\s+/).filter(Boolean);

    if (pids.length === 0) {
      await showHUD("⚠️ Dock is not running");
      return;
    }

    // SIGKILL by PID. killall's default SIGTERM is silently dropped in Raycast's
    // sandbox, so kill -9 the actual PID — macOS relaunches the Dock automatically.
    await run(`/bin/kill -9 ${pids.join(" ")}`);

    await showHUD("✅ Dock restarted");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await showHUD(`❌ Failed to restart Dock: ${message}`);
  }
}
