import { NextRequest, NextResponse } from "next/server";

// Type Roboflow response
interface RoboflowPrediction {
  class: string;
  confidence: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface RoboflowResponse {
  predictions: RoboflowPrediction[];
  // tambahkan field lain jika Roboflow mengembalikan data tambahan
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Convert file ke base64
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");

    // Kirim ke Roboflow
    const res = await fetch(
      `https://detect.roboflow.com/${process.env.ROBOFLOW_MODEL_PATH}?api_key=${process.env.ROBOFLOW_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: base64,
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: "Roboflow API error", details: errText },
        { status: 500 }
      );
    }

    // Gunakan type RoboflowResponse
    const data: RoboflowResponse = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    // Type-safe error handling
    let message = "Unknown error";
    if (err instanceof Error) message = err.message;
    else if (typeof err === "string") message = err;

    return NextResponse.json(
      { error: "Server error", details: message },
      { status: 500 }
    );
  }
}
