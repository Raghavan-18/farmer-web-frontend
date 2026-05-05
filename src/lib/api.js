const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://farmer-ai-system-backend.onrender.com";

/**
 * Sends a farmer advisory request to the Express backend.
 */
export async function requestAdvisory(payload) {
  const { crop, growth_stage, query_text, image_data, audio_data, uid, language } = payload;
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: query_text,
        crop: crop,
        stage: growth_stage || 'General',
        image_data: image_data,
        audioContext: audio_data,
        uid: uid,
        language: language || 'en'
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to fetch advice');
    }

    const data = await response.json();
    
    // Ensure the response structure matches what the frontend expects
    return {
      ...data,
      clarification_needed: data.confidence < 0.5
    };
  } catch (error) {
    console.error('Error in requestAdvisory:', error);
    throw error;
  }
}



