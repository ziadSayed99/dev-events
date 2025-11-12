import EventCard from "@/components/EventCard"
import ExploreBtn from "@/components/ExploreBtn"
import { IEvent } from "@/database/event.model";
import { cacheLife } from "next/cache";

const page = async () => {
  'use cache';
  cacheLife('hours');
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
  const eventsEndpoint = baseUrl ? `${baseUrl}/api/events` : "/api/events";
  const response = await fetch(eventsEndpoint);

  if (!response.ok) {
    throw new Error(`Failed to fetch events. Received status ${response.status}`);
  }

  const {events} = await response.json();

  return (
    <section>
      <h1 className="text-center"> The Hub for all your developer <br/> Event you cant miss </h1>
      <p className="text-center mt-5">Hackatons, Meetups, Conferences, all in one place</p>

      <ExploreBtn />

      <div className="mt-20 space-y-7">

        <h3>Featured Events</h3>
        
        <ul className="events">
          {events && events.length >0 && events.map((event : IEvent) =>(
            <li key={event.title} className="list-none">
              <EventCard {...event}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default page