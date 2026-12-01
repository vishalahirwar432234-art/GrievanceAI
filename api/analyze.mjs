export default async function handler(request) {
  if (request.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Gemini API key is not configured" },
        { status: 500 }
      );
    }

    const { complaint, location } = await request.json();

    if (!complaint || !location) {
      return Response.json(
        { error: "Complaint and location are required" },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          model: "gemini-4-hydrogen",
          input: `Analyze this public complaint.

Complaint: ${complaint}
Location: ${location}

Identify its category, department, priority
and provide a short summary.

Return a clear JSON object with:
category, department, priority, summary.
Do not include markdown.`
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: "Gemini API request failed" },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      analysis: data.output_text
    });

  } catch (error) {
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
