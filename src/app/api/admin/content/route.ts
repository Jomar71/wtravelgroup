import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { getSiteContent, saveSiteContent } from "@/lib/content";
import { siteContentSchema } from "@/lib/content";

async function isAuthorized(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE_NAME)?.value);
}

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  return NextResponse.json(await getSiteContent());
}

export async function PUT(request: Request) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const parsed = siteContentSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: `Contenido inválido: ${parsed.error.issues[0]?.message}` },
        { status: 400 }
      );
    }
    await saveSiteContent(parsed.data);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "No se pudo guardar el contenido." }, { status: 500 });
  }
}
