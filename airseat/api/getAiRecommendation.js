// 파일 경로: netlify/functions/getAiRecommendation.js

exports.handler = async function(event, context) {
  // 1. 프론트엔드에서 보낸 프롬프트를 받습니다.
  const { prompt } = JSON.parse(event.body);
  
  // 2. Netlify에 저장된 비밀 API 키를 사용합니다.
  const apiKey = process.env.GEMINI_API_KEY;
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: {
        parts: [{ text: "You are an expert airline analyst providing helpful, concise advice to travelers. Your tone is friendly and informative. Respond in Korean." }]
    },
  };

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    const text = result.candidates[0].content.parts[0].text;

    // 3. 성공 결과를 프론트엔드로 다시 보냅니다.
    return {
      statusCode: 200,
      body: JSON.stringify({ recommendation: text })
    };

  } catch (error) {
    console.error("Error in Netlify function:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to fetch AI recommendation." })
    };
  }
};