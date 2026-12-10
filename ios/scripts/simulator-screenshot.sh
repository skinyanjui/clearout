#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
out="${SCREENSHOT_DIR:-$PWD/Screenshots}"
mkdir -p "$out"
# Select a real installed iPhone device; no fixed UUID or runtime assumptions.
udid="${SIMULATOR_UDID:-$(xcrun simctl list devices booted available -j | python3 -c '
import json,sys
devices = json.load(sys.stdin)["devices"]
matches = [d for group in devices.values() for d in group if d.get("isAvailable") and d["name"].startswith("iPhone")]
print(matches[0]["udid"] if matches else "")
')}"
if [[ -z "$udid" ]]; then
  udid="$(xcrun simctl list devices available -j | python3 -c '
import json,sys
devices = json.load(sys.stdin)["devices"]
for runtime in sorted(devices, key=lambda s: tuple(int(x) for x in s.split("iOS-")[-1].split("-") if x.isdigit()), reverse=True):
    if "iOS-" not in runtime: continue
    group = [d for d in devices[runtime] if d.get("isAvailable") and d["name"].startswith("iPhone")]
    if group:
        group.sort(key=lambda d: ("Pro" not in d["name"], "Max" in d["name"], d["name"]))
        print(group[0]["udid"])
        break
')"
fi
if [[ -z "$udid" ]]; then
  echo "No available iPhone simulator. Install an iOS runtime in Xcode." >&2
  exit 1
fi
echo "Selected simulator: $udid"
# Boot only when needed; do not erase or shut down a developer's existing device.
if ! xcrun simctl list devices booted -j | python3 -c '
import json,sys
raise SystemExit(0 if any(d["udid"] == sys.argv[1] and d["state"] == "Booted" for group in json.load(sys.stdin)["devices"].values() for d in group) else 1)
' "$udid"; then
  xcrun simctl boot "$udid"
fi
xcodegen generate
# Surface compiler diagnostics in the Checks API as well as retaining full logs.
run_xcode() {
  local result=0
  xcodebuild -project Clearout.xcodeproj -scheme Clearout -configuration Debug \
    -destination "id=$udid" -derivedDataPath DerivedData CODE_SIGNING_ALLOWED=NO "$@" \
    2>&1 | tee "$out/xcodebuild-$1.log" || result=$?
  if [[ "$result" != 0 ]]; then
    python3 - "$out/xcodebuild-$1.log" <<'PYDIAG'
import re,sys
for line in open(sys.argv[1], errors="replace"):
    if ": error:" in line or "error:" in line or "failed" in line.lower():
        message = line.strip().replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
        print("::error::" + message)
PYDIAG
  fi
  return "$result"
}
run_xcode build
xcrun simctl bootstatus "$udid" -b
app="$PWD/DerivedData/Build/Products/Debug-iphonesimulator/Clearout.app"
test -d "$app"
/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' "$app/Info.plist" > "$out/bundle-id.txt"
bundle="$(cat "$out/bundle-id.txt")"
xcrun simctl install "$udid" "$app"
xcrun simctl launch --terminate-running-process "$udid" "$bundle" | tee "$out/launch.txt"
# Allow SwiftUI first layout to finish. No synthetic data or mockups are inserted.
sleep 5
xcrun simctl io "$udid" screenshot "$out/clearout-iphone.png"
test -s "$out/clearout-iphone.png"
xcrun simctl list devices booted > "$out/simulator.txt"
echo "Screenshot saved: $out/clearout-iphone.png"

if [[ "${RUN_UI_TESTS:-1}" == 1 ]]; then
  # XCTest drives real native controls; screenshots are retained as test attachments.
  run_xcode test -parallel-testing-enabled NO -resultBundlePath "$out/NativeUITests.xcresult"
  xcrun xcresulttool export attachments --path "$out/NativeUITests.xcresult" --output-path "$out/UITestAttachments"
fi
