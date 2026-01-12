import { handleLogin } from "@/backend/controllers/authContoller";

export async function POST(req) {
  return handleLogin(req);
}
