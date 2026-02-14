// src/utils/suggestions.js
export function getSuggestions(label, severity) {
  if (label === "Normal") {
    return [
      "Breathing looks stable. Continue monitoring.",
      "Avoid smoke/dust exposure and stay hydrated.",
    ];
  }

  if (label === "Asthma") {
    return severity < 60
      ? [
          "Possible mild asthma pattern: rest and avoid triggers (dust/smoke).",
          "If you have prescribed inhaler, follow your doctor’s plan.",
          "Monitor symptoms for the next 30–60 minutes.",
        ]
      : [
          "High asthma risk pattern: avoid exertion and follow prescribed medication plan.",
          "If chest tightness or shortness of breath increases, seek medical help.",
          "Treat as urgent if wheezing/breathing difficulty worsens.",
        ];
  }

  if (label === "Wheezing") {
    return severity < 60
      ? [
          "Possible wheezing pattern: avoid allergens and smoke/dust immediately.",
          "Steam inhalation may help for some people (if suitable).",
          "If symptoms persist, consult a doctor.",
        ]
      : [
          "Severe wheezing pattern: seek medical advice promptly.",
          "If breathing becomes difficult, treat as urgent and visit a clinic/hospital.",
          "Avoid cold air, smoke, and dust right now.",
        ];
  }

  if (label === "Suspected TB") {
    return [
      "Possible TB screening pattern: do not self-diagnose from device output.",
      "Consult a doctor; confirm using sputum test / chest X-ray as advised.",
      "If cough persists >2 weeks with fever/night sweats/weight loss: prioritize screening.",
    ];
  }

  return ["No suggestion available."];
}
