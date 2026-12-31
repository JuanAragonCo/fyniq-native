import { Bg } from "@/components/common/bg";
import { HouseholdDetail } from "@/components/profile/settings/houshold-list/household-detail/household-detail";

export default function HouseholdDetailPage() {
  return (
    <Bg>
      <HouseholdDetail collection="fixed-payments" />
    </Bg>
  );
}
