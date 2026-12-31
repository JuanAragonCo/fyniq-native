import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { BackLayout } from "@/components/common/back-layout";
import { WhiteCard } from "@/components/common/white-card/white-card";
import { MenuItem } from "@/components/common/white-menu/item";
import { Button } from "@/components/common/ui/Button";
import { Text } from "@/components/common/ui/Text";
import { ExtraLarge, H3, P, Small } from "@/components/common/ui/Typography";
import { ConfirmSheet } from "@/components/common/confirm-sheet";
import { useHouseholdSummaryQ } from "@/modules/households/hooks/queries/use-household-summary";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { useHouseholdDeleteM } from "@/modules/households/hooks/mutations/delete";
import { useLeaveHouseholdM } from "@/modules/households/hooks/mutations/leave";
import { useProfileQ } from "@/modules/profile/hooks/query";
import { useGlobalState } from "@/modules/common/state";
import { formatPrice } from "@/modules/common/utils/format";
import { doubleList } from "@/modules/common/utils/array/double-list/double-list";
import { useListCategoryQ } from "@/modules/categories/hooks/query/list-category";
import { useListExpendingLimitQ } from "@/modules/expending-limit/hooks/query/list-expending-limit";
import { useListFixedPaymentsQ } from "@/modules/fixed-payment/hooks/query/list-payments";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import { ICategory } from "@/modules/categories/models";
import { IExpendingLimit } from "@/modules/expending-limit/models/expending-limit.model";
import Feather from "@expo/vector-icons/Feather";
import { ActivityIndicator, useWindowDimensions, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Section } from "../section";
import { AddCategorySheet } from "./add-category-sheet";
import { AddLimitSheet } from "./add-limit-sheet";
import { RenameSheet } from "./rename-sheet";
import { InviteSheet } from "./invite-sheet";
import { AddFixedPayment } from "./add-fixed-payment/add-fixed-payment";
import { limitDisplay, membership, monthlyFixedTotal, paymentDays } from "./preferences";

type Collection = "limits" | "categories" | "fixed-payments" | "members";
type Dialog =
  | { kind: "limit"; item?: IExpendingLimit }
  | { kind: "category"; item?: ICategory }
  | { kind: "payment"; item?: IFixedPayment }
  | { kind: "invite" | "rename" | "leave" | "delete" };

function icon(name: React.ComponentProps<typeof Feather>["name"]) {
  return function MenuIcon({color}: {color?: string}) {
    return <Feather name={name} size={21} color={color} />;
  };
}

export function HouseholdDetail({ collection }: { collection?: Collection }) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation("common", { keyPrefix: "profile.householdDetail" });
  const { colors } = useAppTheme();
  const { width, fontScale } = useWindowDimensions();
  const households = useHouseholdsQ();
  const user = useProfileQ();
  const household = households.households?.find(h => h.id === id);
  const member = membership(household, user.profile?.id);
  const summary = useHouseholdSummaryQ(id);
  const limits = useListExpendingLimitQ(id);
  const categories = useListCategoryQ(id);
  const payments = useListFixedPaymentsQ(id);
  const { deleteHousehold, isDeleting } = useHouseholdDeleteM();
  const { leaveHousehold, isLeaving } = useLeaveHouseholdM();
  const [dialog, open] = useState<Dialog | null>(null);
  const [summaryHeight, setSummaryHeight] = useState(0);
  const [failure, setFailure] = useState("");
  const close = () => { open(null); setFailure(""); };

  function retry(refresh: () => void) {
    return (
      <WhiteCard className="mx-card gap-sm">
        <P>{t("unavailable")}</P>
        <Button variant="secondary" onPress={refresh}><Text>{t("retry")}</Text></Button>
      </WhiteCard>
    );
  }

  if (!household || !member || user.error || households.error) {
    return (
      <BackLayout title={t("preferences")}>
        {households.isPending || user.isLoading ? <ActivityIndicator /> :
          retry(() => { void households.refetch(); void user.refetch(); })}
      </BackLayout>
    );
  }

  const navigate = (section: Collection) => () => router.push({
    pathname: `/auth/home/profile/household/[id]/${section}` as const, params: {id},
  });
  const invite = () => open({kind: "invite"});
  const remove = async () => {
    if (isDeleting || isLeaving) return;
    const deleting = dialog?.kind === "delete";
    if (deleting !== member.isOwner) return;
    setFailure("");
    try {
      if (deleting) await deleteHousehold({id});
      else await leaveHousehold({id});
      const {selectedHousehold, setHousehold} = useGlobalState.getState();
      if (selectedHousehold?.id === id) {
        setHousehold(households.households?.find(h => h.id !== id) ?? null);
      }
      close();
      router.dismissTo(deleting ? "/auth/home/profile/profile-home" : "/auth/home/dashboard/main");
    } catch {
      setFailure(t("failed"));
    }
  };

  const overview = () => {
    const monthlyTotal = payments.fixedPayments && monthlyFixedTotal(payments.fixedPayments);
    const stackAmounts = width / fontScale < 380;
    const reset = household.lastExecution;
    const limitCount = limits.expendingLimits?.length ?? 0;
    const spending: MenuItem[] = [
      {
        label: t("limits"), icon: icon("sliders"), onPress: navigate("limits"),
        display: limits.error ? "—" : limitCount > 1
          ? t("limitCount", { count: limitCount })
          : limitDisplay(limits.expendingLimits),
      },
      {
        label: t("categories"), icon: icon("grid"), onPress: navigate("categories"),
        display: categories.error ? "—" : categories.categories
          ? t("categoryCount", { count: categories.categories.length }) : "…",
      },
      {
        label: t("fixedPayments"), icon: icon("calendar"), onPress: navigate("fixed-payments"),
        display: payments.error ? "—" : payments.fixedPayments
          ? t("scheduled", { count: payments.fixedPayments.length }) : "…",
      },
    ];
    return <>
      <View className="pt-sm" onLayout={({nativeEvent}) => setSummaryHeight(nativeEvent.layout.height)}>
        {summary.error ? retry(() => summary.refetch()) :
          <WhiteCard className="mx-card">
            <View className="flex-row flex-wrap items-center justify-between gap-xs">
              <P className="text-muted-foreground">{t("total")}</P>
              {reset?.isValid() && <Small className="text-muted-foreground">
                {t("lastReset", { date: reset.format("D MMM YYYY") })}
              </Small>}
            </View>
            {summary.summary ? (
              <ExtraLarge adjustsFontSizeToFit numberOfLines={1}>
                {formatPrice(summary.summary.totalSpent)}
              </ExtraLarge>
            ) : <ActivityIndicator />}
            <View className="mt-md pt-md border-t border-divider">
              {payments.isPending ? <ActivityIndicator /> : payments.error || monthlyTotal === undefined ?
                <Small className="text-muted-foreground">{t("monthlyFixedUnavailable")}</Small> :
                <View className={stackAmounts ? "gap-xs" : "flex-row items-center justify-between gap-sm"}>
                  <View className="flex-row items-center gap-sm shrink">
                    <Feather name="repeat" size={17} color={colors.accentColor} />
                    <P className="text-muted-foreground shrink">{t("monthlyFixed")}</P>
                  </View>
                  <Text className="text-value leading-value font-medium">{formatPrice(monthlyTotal)}</Text>
                </View>}
            </View>
          </WhiteCard>}
      </View>
      <Section title={t("spending")} items={spending} />
      <Section title={t("household")} items={[
        { label: t("members"), display: t("people", {count: household.members.length}), icon: icon("users"), onPress: navigate("members") },
        { label: t("inviteMember"), icon: icon("user-plus"), onPress: invite },
        { label: t("rename"), icon: icon("edit-2"), onPress: () => open({kind: "rename"}) },
      ]} />
      <View className="px-card gap-sm">
        <H3 className="px-md">{t("actions")}</H3>
        <Button className="rounded-2xl" variant="destructive-fill"
          onPress={() => open({kind: member.isOwner ? "delete" : "leave"})}>
          <Text>{t(member.isOwner ? "deleteHousehold" : "leaveHousehold")}</Text>
        </Button>
        <Small className="text-muted-foreground px-md">
          {t(member.isOwner ? "deleteExplanation" : "leaveExplanation")}
        </Small>
      </View>
    </>;
  };

  function list(title: string, items: MenuItem[], empty: string, label: string, action: () => void) {
    return <>
      {items.length ? <Section title={title} items={items} /> :
        <WhiteCard className="mx-card py-xl items-center"><H3>{empty}</H3></WhiteCard>}
      <Button className="mx-card rounded-2xl" onPress={action}><Text>＋ {label}</Text></Button>
    </>;
  }

  const content = () => {
    if (!collection) return overview();
    if (collection === "members") {
      const members = household.members;
      return list(t("memberCount", {count: members.length}), members.map(({profile, isOwner}) => ({
        label: profile.firstName, initials: profile.firstName.slice(0, 1).toUpperCase(),
        display: t(isOwner ? "owner" : "member"),
      })), "", t("inviteMember"), invite);
    }
    const query = {limits, categories, "fixed-payments": payments}[collection];
    if (query.error) return retry(() => query.refetch());
    if (query.isPending) return <ActivityIndicator />;
    if (collection === "limits") {
      const entries = limits.expendingLimits ?? [];
      return list(t("limitCount", {count: entries.length}), entries.map(item => ({
        label: item.name || t("limits"), display: formatPrice(item.amount), color: item.color,
        onPress: () => open({kind: "limit", item}),
      })), t("emptyLimits"), t("addLimit"), () => open({kind: "limit"}));
    }
    if (collection === "categories") {
      const entries = categories.categories ?? [];
      const single = width / fontScale < 370 || entries.some(item => item.name.length > 14);
      const pairs = single ? entries.map(item => [item]) : doubleList(entries);
      return list(t("categoryCount", {count: entries.length}), pairs.map(([first, second]) => ({
        single, label: first.name, color: first.color, label2: second?.name ?? "", color2: second?.color ?? "",
        onPress: () => open({kind: "category", item: first}),
        onPress2: () => second && open({kind: "category", item: second}),
      })), t("emptyCategories"), t("createCategory"), () => open({kind: "category"}));
    }
    const entries = payments.fixedPayments ?? [];
    return list(t("paymentCount", {count: entries.length}), entries.map(item => ({
      label: item.name, display: formatPrice(item.amount),
      subtitle: t("monthly", {days: paymentDays(item.cron).join(", ") || "—"}),
      onPress: () => open({kind: "payment", item}),
    })), t("emptyPayments"), t("addPayment"), () => open({kind: "payment"}));
  };

  const props = { household, onClose: close };
  const deleting = dialog?.kind === "delete";
  return (
    <>
      <BackLayout summaryHeight={collection ? undefined : summaryHeight} caption={collection ? household.name : t("preferences")}
        title={collection ? t(collection === "fixed-payments" ? "fixedPayments" : collection) : household.name}>
        <View className={collection ? "py-card gap-card" : "pb-card gap-lg"}>{content()}</View>
      </BackLayout>
      {dialog?.kind === "limit" && <AddLimitSheet {...props} item={dialog.item} />}
      {dialog?.kind === "category" && <AddCategorySheet {...props} item={dialog.item} />}
      {dialog?.kind === "payment" && <AddFixedPayment {...props} item={dialog.item} />}
      {dialog?.kind === "invite" && <InviteSheet {...props} item={member} />}
      {dialog?.kind === "rename" && <RenameSheet {...props} />}
      {(deleting || dialog?.kind === "leave") && <ConfirmSheet destructive
        title={t(deleting ? "deleteHouseholdTitle" : "leaveHouseholdTitle", { household: household.name })}
        description={t(deleting ? "thisWillPermanently" : "leaveHouseholdDescription", { household: household.name })}
        confirmText={t(deleting ? "deleteHousehold" : "leaveHousehold")} error={failure}
        onCancel={close} onConfirm={remove} isLoading={isDeleting || isLeaving} />}
    </>
  );
}
