import { NextRequest, NextResponse } from "next/server";
import {
  parseMetaSignedRequest,
  SocialPublisherService,
} from "@/lib/socialPublisher";

const META_APP_SECRET = process.env.META_APP_SECRET || "streamly_meta_secret_fallback";
const publisher = new SocialPublisherService();

/**
 * Meta Platform Data Deletion Callback per Meta Platform Policy § 5.a.
 * When a user removes the Streamly app from their Meta settings, Meta POSTs
 * a signed_request containing user_id. We verify the HMAC-SHA256 signature,
 * purge user data, and return a tracking URL and confirmation code.
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const signedRequest = formData.get("signed_request") as string;

    if (!signedRequest) {
      return NextResponse.json(
        { error: "signed_request parameter missing" },
        { status: 400 }
      );
    }

    const payload = parseMetaSignedRequest(signedRequest, META_APP_SECRET);

    if (!payload) {
      return NextResponse.json(
        { error: "Invalid or tampered signed_request signature" },
        { status: 403 }
      );
    }

    const userId = payload.user_id;
    const origin = request.nextUrl.origin || "https://streamly.live";

    // Generate compliant deletion status response
    const deletionResponse = publisher.generateDataDeletionResponse(
      userId,
      origin
    );

    return NextResponse.json(deletionResponse);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Data deletion callback failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
