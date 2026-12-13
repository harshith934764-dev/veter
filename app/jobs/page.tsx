import JobSearch from "./JobSearch";

const title = "Software Jobs in India";
const description = "Search software jobs across India, check your résumé privately and apply directly with employers.";
export const metadata = {
  title, description,
  openGraph: { title, description, url: "https://theveter.in/jobs.html" },
  twitter: { title, description }
};

export default function JobsPage(){
  return <div className="v-hub"><JobSearch /></div>;
}
