import { AnalysisResult } from '../types';

const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY || '';

export async function analyzeGuinnessImage(imageUri: string): Promise<AnalysisResult> {
  try {
    // Convert image to base64
    const response = await fetch(imageUri);
    const blob = await response.blob();
    const base64 = await blobToBase64(blob);

    // Remove data URL prefix if present
    const base64Data = base64.split(',')[1] || base64;

    // Call Claude API with vision
    const apiResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/jpeg',
                  data: base64Data,
                },
              },
              {
                type: 'text',
                text: `Analyze this Guinness beer photo and rate how well the foam line "splits the G" on the Guinness logo.

The "Split the G" is when the foam/head line perfectly bisects the Guinness harp logo on the glass.

Please provide:
1. An overall score out of 100
2. Split accuracy (0-100): How precisely the foam line splits through the middle of the G/harp
3. Foam quality (0-100): Quality and thickness of the head
4. Positioning (0-100): How well the glass is positioned to show the split

Respond in JSON format:
{
  "score": <overall score 0-100>,
  "splitAccuracy": <0-100>,
  "foamQuality": <0-100>,
  "positioning": <0-100>,
  "analysis": "<brief fun commentary on the pour>"
}`,
              },
            ],
          },
        ],
      }),
    });

    if (!apiResponse.ok) {
      throw new Error(`API request failed: ${apiResponse.status}`);
    }

    const data = await apiResponse.json();
    const textContent = data.content.find((c: any) => c.type === 'text')?.text || '{}';

    // Extract JSON from the response
    const jsonMatch = textContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse AI response');
    }

    const result = JSON.parse(jsonMatch[0]);

    return {
      score: result.score || 0,
      analysis: result.analysis || 'No analysis available',
      splitAccuracy: result.splitAccuracy || 0,
      foamQuality: result.foamQuality || 0,
      positioning: result.positioning || 0,
    };
  } catch (error) {
    console.error('Error analyzing image:', error);
    // Return a mock score for development/testing
    return {
      score: Math.floor(Math.random() * 40) + 60, // Random score 60-100
      analysis: 'Could not analyze image. Make sure to add your ANTHROPIC_API_KEY to .env file.',
      splitAccuracy: Math.floor(Math.random() * 40) + 60,
      foamQuality: Math.floor(Math.random() * 40) + 60,
      positioning: Math.floor(Math.random() * 40) + 60,
    };
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.readAsDataURL(blob);
  });
}
