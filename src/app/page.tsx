import archiveData from "@/data/agapeTheologyData.json";
import AgapeQaExplorer from "@/components/AgapeQaExplorer";
import type { AgapeTheologyArchive } from "@/types/theology";

const archive = archiveData as AgapeTheologyArchive;

export default function HomePage() {
  return <AgapeQaExplorer archive={archive} />;
}
