// app/api/sendData/route.ts
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { inputValue } = await req.json();

    // Step 1: Send input directly (ip-api supports IP or domain)
    const geoRes = await fetch(`http://ip-api.com/json/${inputValue}`);
    const geoData = await geoRes.json();

    if (geoData.status === "fail") {
      return NextResponse.json({ success: false, message: "Invalid IP/domain" });
    }

    return NextResponse.json({
      success: true,
      ip: geoData.query, // ip-api returns final resolved IP here
      lat: geoData.lat,
      lon: geoData.lon,
      city: geoData.city,
      country: geoData.country,
    });
  } catch (err) {
    console.error("Error:", err);
    return NextResponse.json({ success: false, message: "Server error" });
  }
}
