import { NextRequest, NextResponse } from "next/server";
import * as fs from "fs";
import * as path from "path";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fileParam = searchParams.get("file");

  if (!fileParam) {
    return NextResponse.json({ error: "Missing file parameter" }, { status: 400 });
  }

  // fileParam format: SESSION_ID_docx or SESSION_ID_xlsx
  const lastUnder = fileParam.lastIndexOf("_");
  if (lastUnder === -1) {
    return NextResponse.json({ error: "Invalid file parameter" }, { status: 400 });
  }

  const sessionId = fileParam.substring(0, lastUnder);
  const fileType = fileParam.substring(lastUnder + 1);

  if (!["docx", "xlsx"].includes(fileType)) {
    return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
  }

  // Sanitise sessionId — only allow UUID-like strings
  if (!/^[a-f0-9-]{36}$/.test(sessionId)) {
    return NextResponse.json({ error: "Invalid session ID" }, { status: 400 });
  }

  const ext = fileType === "docx" ? "docx" : "xlsx";
  const suffix = fileType === "docx" ? "audit" : "analysis";
  const filePath = path.join("/tmp", `${sessionId}_${suffix}.${ext}`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json(
      { error: "File not found. It may have expired (files are kept for 1 hour)." },
      { status: 404 }
    );
  }

  const fileBuffer = fs.readFileSync(filePath);
  const contentType =
    fileType === "docx"
      ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

  const fileName =
    fileType === "docx" ? `najah-brand-audit.docx` : `najah-instagram-analysis.xlsx`;

  return new Response(fileBuffer, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Content-Length": fileBuffer.length.toString(),
    },
  });
}
