import { NextResponse } from "next/server";
import { logAuditEvent, requireAdmin } from "@/lib/auth/require-admin";
import { listAdminRsvps } from "@/lib/dal/admin";
import { handleAdminError } from "@/lib/http/responses";
import { escapeCsvCell } from "@/lib/security/crypto";

export async function GET() {
  let actor;
  try {
    actor = await requireAdmin(["owner", "editor"]);
  } catch (err) {
    return handleAdminError(err);
  }

  try {
    const rsvps = await listAdminRsvps();
    const header = [
      "Household",
      "Event",
      "Status",
      "Guest Count",
      "Attendees",
      "Needs Accommodation",
      "Dietary Notes",
      "Travel Notes",
      "Message",
      "Updated At",
    ].join(",");

    const lines = rsvps.map((r) =>
      [
        r.householdLabel,
        r.eventTitle,
        r.status,
        r.guestCount,
        r.attendeeNames.join("; "),
        r.needsAccommodation ? "Yes" : "No",
        r.dietaryNotes ?? "",
        r.travelNotes ?? "",
        r.message ?? "",
        r.updatedAt,
      ]
        .map(escapeCsvCell)
        .join(","),
    );

    await logAuditEvent({
      actor,
      action: "rsvp.export_csv",
      entityType: "rsvp",
      metadata: { rowCount: rsvps.length },
    });

    const csv = [header, ...lines].join("\r\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="wedding-rsvps.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleAdminError(err);
  }
}
