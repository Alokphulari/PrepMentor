import CodeAssessmentWorkspace from "../components/CodeAssessmentWorkspace";
import { useSearchParams } from "react-router-dom";

export default function PlacementCoding() {
  const [searchParams] = useSearchParams();
  const companyId = searchParams.get("company");
  return <CodeAssessmentWorkspace mode="placement" companyId={companyId} />;
}
