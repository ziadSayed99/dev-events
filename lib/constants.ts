export type Event = {
  image: string;
  title: string;
  slug: string;
  location: string;
  date: string;
  time: string;
  type: "Conference" | "Hackathon" | "Meetup";
};

export const events: Event[] = [
  {
    image: "/images/event1.png",
    title: "React Conf 2025",
    slug: "react-conf-2025",
    location: "San Francisco, CA",
    date: "May 15-16, 2025",
    time: "9:00 AM - 6:00 PM PST",
    type: "Conference"
  },
  {
    image: "/images/event2.png",
    title: "Global AI Hackathon",
    slug: "global-ai-hackathon",
    location: "Virtual & In-Person",
    date: "March 22-24, 2025",
    time: "48-hour event",
    type: "Hackathon"
  },
  {
    image: "/images/event3.png",
    title: "Web Summit 2025",
    slug: "web-summit-2025",
    location: "Lisbon, Portugal",
    date: "November 4-7, 2025",
    time: "9:00 AM - 7:00 PM WET",
    type: "Conference"
  },
  {
    image: "/images/event4.png",
    title: "DevOps Days NYC",
    slug: "devops-days-nyc",
    location: "New York, NY",
    date: "June 10-11, 2025",
    time: "8:00 AM - 5:00 PM EST",
    type: "Conference"
  },
  {
    image: "/images/event5.png",
    title: "Node.js Interactive",
    slug: "nodejs-interactive",
    location: "Vancouver, Canada",
    date: "September 18-20, 2025",
    time: "9:00 AM - 6:00 PM PDT",
    type: "Conference"
  },
  {
    image: "/images/event6.png",
    title: "Startup Weekend Tech",
    slug: "startup-weekend-tech",
    location: "Austin, TX",
    date: "April 12-14, 2025",
    time: "54-hour event",
    type: "Hackathon"
  }
];

    