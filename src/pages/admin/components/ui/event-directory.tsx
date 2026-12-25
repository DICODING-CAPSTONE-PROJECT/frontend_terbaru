import EventsManagePage from "@/EventsManagePage";
import ParticipantsPage from "@/ParticipantsPage";

export default function EventDirectory({
  view,
  route,
}: {
  view: "events" | "participants";
  route?: string;
}) {
  if (view === "events") {
    return <EventsManagePage />;
  }
  return <ParticipantsPage route={route} />;
}
