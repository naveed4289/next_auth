import { NextResponse } from "next/server";
import pool from "@/backend/db";

export async function GET() {
  try {
    await pool.query("SELECT 1");

    return NextResponse.json({
      ok: true,
      message: "DB connected successfully 🚀",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err.message,
      },
      { status: 500 }
    );
  }
}
