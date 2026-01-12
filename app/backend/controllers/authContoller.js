import { NextResponse } from "next/server";
import pool from "@/backend/db";
import { signupHelper, loginHelper } from "@/backend/utilis/auth/authValidators";

export async function handleSignup(req) {
  try {
    const body = await req.json();

    // Call signup helper
    const { username, email, hashedPassword, company } = await signupHelper(body, pool);

    // Insert user into DB
    const result = await pool.query(
      "INSERT INTO users (username, email, password, company) VALUES ($1,$2,$3,$4) RETURNING id, username, email, role, company",
      [username, email, hashedPassword, company]
    );

    const user = result.rows[0];

    return NextResponse.json({
      status: "success",
      message: "Signup successful",
      data: user
    });
  } catch (err) {
    return NextResponse.json({
      status: "error",
      message: err.message
    }, { status: 400 });
  }
}

export async function handleLogin(req) {
  try {
    const body = await req.json();

    // Call login helper
    const { user, token } = await loginHelper(body, pool);

    const { id, username, email, role, company } = user;

    return NextResponse.json({
      status: "success",
      message: "Login successful",
      data: { id, username, email, role, company, token }
    });
  } catch (err) {
    return NextResponse.json({
      status: "error",
      message: err.message
    }, { status: 400 });
  }
}
