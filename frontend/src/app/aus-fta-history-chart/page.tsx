import type { Metadata } from "next";
import FtaClient from "./fta-client";

const description =
  "Australian free-to-air television stations, callsigns, and network affiliations from 1956.";
const title = "Australian FTA History Chart";

export const metadata: Metadata = {
  description,
  openGraph: {
    description,
    siteName: "webEPG",
    title: `${title} | webEPG`,
    type: "website",
  },
  title,
  twitter: {
    card: "summary_large_image",
    description,
    title: `${title} | webEPG`,
  },
};

export default function FtaHistoryChartPage() {
  return <FtaClient />;
}
