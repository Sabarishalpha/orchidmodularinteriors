import { NextResponse } from "next/server";
import { getFirebasePublicConfig } from "@/lib/firebase-public-config";

export const dynamic = "force-dynamic";

const noCacheHeaders = {
  "Cache-Control": "no-store, no-cache, max-age=0, must-revalidate",
};

export function GET() {
  const { config, missing } = getFirebasePublicConfig();

  if (!config) {
    return NextResponse.json(
      {
        error: "Firebase client configuration is incomplete.",
        missing,
      },
      { status: 503, headers: noCacheHeaders },
    );
  }

  return NextResponse.json(config, { headers: noCacheHeaders });
}
