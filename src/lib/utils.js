/**
 * Formats the API response into a human-readable string for the chat.
 */
export function formatAdvisoryReply(response) {
  if (!response) return "No response data available.";

  if (response.raw_content) {
    return response.raw_content;
  }
  
  if (response.friendly_advisory) {
    const { happening, reason, steps } = response.friendly_advisory;
    return [
      happening,
      `Possible reason:\n- ${reason}`,
      `What you can do:\n- ${steps.join("\n- ")}`,
    ].join("\n\n");
  }

  // Fallback to technical format if friendly_advisory is missing
  const recommendationText = response.recommendation && response.recommendation.length
    ? `Recommendations:\n- ${response.recommendation.join("\n- ")}`
    : "Recommendations: none";

  const precautionText = response.precautions && response.precautions.length
    ? `Precautions:\n- ${response.precautions.join("\n- ")}`
    : "Precautions: none";

  return [
    `Diagnosis: ${response.diagnosis}`,
    recommendationText,
    precautionText,
  ].join("\n\n");
}
