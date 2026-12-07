// Tiny haptics helper for the web.
//
// Android (Chrome and friends): the Vibration API, with a different pattern per moment.
// iPhone: Safari has no Vibration API, but on iOS 18+ toggling a native switch
// (<input type="checkbox" switch>) plays the system haptic, so we click a hidden one.
// iOS only allows that during a tap, so on iPhone just `tap()` buzzes; the later
// success/error ones are Android-only. Everywhere else these calls do nothing.

type Pattern = number | number[];

const patterns = {
  tap: 12 as Pattern,
  success: [18, 70, 30] as Pattern,
  error: [40, 60, 40, 60, 40] as Pattern,
};

function iosTick() {
  if (typeof document === "undefined") return;
  const label = document.createElement("label");
  label.ariaHidden = "true";
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.appendChild(input);
  document.head.appendChild(label);
  label.click();
  document.head.removeChild(label);
}

function play(kind: keyof typeof patterns) {
  if (typeof navigator === "undefined") return;
  if (typeof navigator.vibrate === "function") {
    navigator.vibrate(patterns[kind]);
  } else {
    iosTick();
  }
}

export const haptics = {
  tap: () => play("tap"),
  success: () => play("success"),
  error: () => play("error"),
};
