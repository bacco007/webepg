"use client";

import { FtaGraph } from "@/components/fta-graph/fta-graph";
import { ausFtaGraph } from "@/lib/fta-graph";

export default function FtaClient() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <FtaGraph model={ausFtaGraph} />
    </div>
  );
}
