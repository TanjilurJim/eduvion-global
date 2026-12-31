import { connection } from "next/server";
import { NextResponse } from "next/server";
import { getMediaBinary } from "@/modules/cms/service";
import { uuidSchema } from "@/modules/users/validators";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid media id." }, { status: 400 });
  }

  const asset = await getMediaBinary(parsedId.data);
  if (!asset) {
    return NextResponse.json({ error: "Media not found." }, { status: 404 });
  }

  const headers = new Headers({
    "Content-Type": asset.mimeType,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=31536000, immutable",
  });

  // Sandbox SVGs so embedded scripts can never execute if opened directly.
  if (asset.mimeType === "image/svg+xml") {
    headers.set("Content-Security-Policy", "sandbox; default-src 'none'");
  }

  return new NextResponse(new Uint8Array(asset.data), {
    status: 200,
    headers,
  });
}
