import { NextResponse } from "next/server";

export async function GET() {
  const apiUrl = process.env.APPS_SCRIPT_JSON_URL;
  if (!apiUrl) {
    return NextResponse.json(
      { error: "APPS_SCRIPT_JSON_URL belum diatur." },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(apiUrl, { next: { revalidate: 120 } });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Gagal mengambil data dari Apps Script." },
        { status: 502 }
      );
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Terjadi kesalahan saat memuat data." },
      { status: 500 }
    );
  }
}
