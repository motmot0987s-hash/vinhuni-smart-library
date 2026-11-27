import { createClient } from "npm:@supabase/supabase-js@2";

const origin = "https://motmot0987s-hash.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};
const reply = (status: number, message: string) =>
  new Response(JSON.stringify({ message }), { status, headers });

Deno.serve(async (req) => {
  if (req.headers.get("origin") !== origin) return reply(403, "Nguồn truy cập không hợp lệ.");
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, "Phương thức không được hỗ trợ.");
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return reply(401, "Vui lòng đăng nhập Admin.");

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const options = { auth: { persistSession: false, autoRefreshToken: false } };
    const caller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      ...options, global: { headers: { Authorization: "Bearer " + token } },
    });
    const { data: identity, error: identityError } = await caller.auth.getUser(token);
    if (identityError || !identity.user) return reply(401, "Phiên đăng nhập đã hết hạn.");
    const { data: allowed, error: roleError } = await caller.rpc("smartlib_is_admin");
    if (roleError || allowed !== true) return reply(403, "Tài khoản chưa có quyền quản trị.");

    const payload = await req.json();
    const email = typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
    if (!/^[a-z0-9][a-z0-9.+]*@gmail\.com$/.test(email) && payload?.action === "create") {
      return reply(400, "Nhập đúng địa chỉ Gmail.");
    }
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, options);
    if (payload?.action === "create") {
      const name = typeof payload.name === "string" ? payload.name.trim() : "";
      const studentId = typeof payload.student_id === "string" ? payload.student_id.trim() : "";
      const cohort = typeof payload.cohort === "string" ? payload.cohort.trim() : "";
      const password = typeof payload.password === "string" ? payload.password : "";
      if (!name || name.length > 120 || !/^\d{15}$/.test(studentId) ||
          !/^[1-9]\d{0,2}$/.test(cohort) || password.length < 8 ||
          new TextEncoder().encode(password).length > 72 || !/[A-Z]/.test(password) ||
          !/[!@#$%^&*()_+\-=\[\]{};':"|<>?,./\x60~\\]/.test(password)) {
        return reply(400, "Kiểm tra họ tên, mã sinh viên, khóa và mật khẩu.");
      }
      const { error } = await admin.auth.admin.createUser({
        email, password, email_confirm: true,
        user_metadata: { full_name: name, student_id: studentId, cohort },
      });
      if (error) return error.code === "email_exists" || error.code === "user_already_exists"
        ? reply(409, "Email này đã có tài khoản.")
        : reply(400, "Tạo tài khoản thất bại. Kiểm tra các trường và thử lại.");
      return reply(201, "Đã thêm độc giả.");
    }

    if (payload?.action === "delete") {
      if (!email || email === identity.user.email?.toLowerCase()) return reply(400, "Chọn đúng tài khoản độc giả.");
      const { data: readers, error: listError } = await caller.rpc("smartlib_list_reader_cards");
      if (listError || !readers.some((reader: { email: string }) => reader.email.toLowerCase() === email)) {
        return reply(404, "Không tìm thấy tài khoản độc giả có thể xóa.");
      }
      for (let page = 1; page <= 20; page++) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
        if (error) return reply(502, "Chưa tra được tài khoản.");
        const target = data.users.find((user) => user.email?.toLowerCase() === email);
        if (target) {
          const { error: removeError } = await admin.auth.admin.deleteUser(target.id);
          return removeError ? reply(409, "Chưa xóa được tài khoản.") : reply(200, "Đã xóa tài khoản độc giả.");
        }
        if (data.users.length < 200) break;
      }
      return reply(404, "Không tìm thấy tài khoản độc giả.");
    }
    return reply(400, "Thao tác không hợp lệ.");
  } catch {
    return reply(500, "Không thể xử lý yêu cầu quản trị.");
  }
});
