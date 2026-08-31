import { currentSession } from "@/lib/session-server";
import { isAdminSession } from "@/lib/admin";
import { buatTemplate } from "@/lib/excel";

export async function GET() {
  const session = await currentSession();
  if (!(await isAdminSession(session))) {
    return new Response("Tidak diizinkan.", { status: 403 });
  }

  const buffer = await buatTemplate();
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="template-soal-master-asn.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
