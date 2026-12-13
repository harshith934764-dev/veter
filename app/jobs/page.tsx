import JobSearch from "./JobSearch";

const title = "Jobs in India";
const description = "Search employer job boards by role, company or city and save openings on this device.";
export const metadata = {
  title, description,
  openGraph: { title, description, url: "https://theveter.in/jobs.html" },
  twitter: { title, description }
};

export default function JobsPage(){
  return <div className="v-hub"><JobSearch /></div>;
}
