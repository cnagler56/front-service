import CostaSotaHome from "../_site/CostaSotaHome";
import { getContent } from "../_site/siteContent";

export const revalidate = 3600; // what owners edit shows at once; this is only a safety net

export default async function CostaSotaPage() {
  return <CostaSotaHome {...(await getContent()).home} />;
}
