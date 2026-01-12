import { handleSignup } from "../../../backend/controllers/authContoller";

export async function POST(req) {
  return handleSignup(req);
}
