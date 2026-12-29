import { BackLayout } from "@/components/common/back-layout";
import { useHouseholdSummaryQ } from "@/modules/households/hooks/queries/use-household-summary";
import { Alert, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { RefObject, useCallback, useMemo, useRef } from "react";
import { Section } from "../section";
import { formatPrice } from "@/modules/common/utils/format";
import { MenuItem } from "@/components/common/white-menu/item";
import { useTranslation } from "react-i18next";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Button } from "@/components/common/ui/Button";
import { Text } from '@/components/common/ui/Text';
import { useListCategoryQ } from "@/modules/categories/hooks/query/list-category";
import { doubleList } from "@/modules/common/utils/array/double-list/double-list";
import { AddCategorySheet } from "./add-category-sheet";
import BottomSheet from "@gorhom/bottom-sheet";
import { SetSheetData, useSheetState } from "./state";
import { useListExpendingLimitQ } from "@/modules/expending-limit/hooks/query/list-expending-limit";
import { AddLimitSheet } from "./add-limit-sheet";
import { RenameSheet } from "./rename-sheet";
import { InviteSheet } from "./invite-sheet";
import { ConfirmSheet } from "@/components/common/confirm-sheet";
import { useHouseholdDeleteM } from "@/modules/households/hooks/mutations/delete";
import { useListFixedPaymentsQ } from "@/modules/fixed-payment/hooks/query/list-payments";
import { AddFixedPayment } from "./add-fixed-payment/add-fixed-payment";
import { useLeaveHouseholdM } from "@/modules/households/hooks/mutations/leave";
import _ from "lodash";
import { useExpProfileQ } from "@/modules/profile/hooks/query/experience-profile";
import { notificationService } from "@/modules/common/services/notification.service";

export function HouseholdDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { summary } = useHouseholdSummaryQ(id!)
  const { households } = useHouseholdsQ();
  const { categories } = useListCategoryQ(id);
  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })
  const router = useRouter();
  const addCategoryRef = useRef<BottomSheet>(null);
  const addLimitRef = useRef<BottomSheet>(null);
  const renameRef = useRef<BottomSheet>(null);
  const inviteRef = useRef<BottomSheet>(null);
  const deleteRef = useRef<BottomSheet>(null);
  const leaveConfirmRef = useRef<BottomSheet>(null);
  const fixedPaymentRef = useRef<BottomSheet>(null);
  const household = useMemo(() => {
    if (!households) return;
    return households.find(hh => hh.id === id)
  }, [households, id]);
  const setData = useSheetState(s => s.setData);
  const clear = useSheetState(s => s.clear);
  const { expendingLimits } = useListExpendingLimitQ(id);
  const { deleteHousehold, isDeleting } = useHouseholdDeleteM();
  const { fixedPayments } = useListFixedPaymentsQ(id);
  const { leaveHousehold, isLeaving } = useLeaveHouseholdM();
  const { profileExp } = useExpProfileQ();

  const member = useMemo(() => {
    if (!household || !profileExp) return null;

    return household.members.find(member => member.profile.id === profileExp.user.id) || null
  }, [profileExp, household])

  const handleDelete = () => {


    deleteHousehold({ id }).then(() => {
      router.dismissTo('/auth/home/profile/profile-home')
    }).catch(console.error)

  }

  const handleLeave = () => {

    leaveHousehold({ id }).then(() => {
      router.dismissTo('/auth/home/dashboard/main')
    }).catch(err => {
      const message = _.at(err, 'response.data.message')[0];
      if (message) {
        Alert.alert(message);
      }
      else {
        Alert.alert(t('thereWasAnErrorLeaving'))
      }
    });
  }

  const openSheet = useCallback((modal: RefObject<BottomSheet | null>, data?: SetSheetData) => {
    if (data) {
      setData(data)
    } else {
      clear();
    }

    modal.current?.expand();
  }, [clear, setData]);

  const fixedPaymentsItems: MenuItem[] = useMemo(() => {
    if (!fixedPayments) return [];
    const items = fixedPayments.map(payment => ({
      label: payment.name,
      onPress: () => openSheet(fixedPaymentRef, payment)
    }));

    return [
      ...items,
      {
        button: true,
        label: t('add'),
        icon: ({ color }: { color?: string }) => <MaterialCommunityIcons color={color} name="plus-circle-outline" size={22} />,
        onPress: () => openSheet(fixedPaymentRef)
      }
    ]

  }, [fixedPayments, t, openSheet])


  const categoryItems: MenuItem[] = useMemo(() => {
    if (!categories) return [];

    return [...doubleList(categories).map(([cat1, cat2]) => ({
      label: cat1.name,
      color: cat1.color,
      label2: cat2?.name || '--',
      color2: cat2?.color || '#fff',
      onPress: () => openSheet(addCategoryRef, cat1),
      onPress2: () => cat2 && openSheet(addCategoryRef, cat2),
    })),
    {
      label: t('createCategory'),
      icon: ({ color }: { color?: string }) => <MaterialCommunityIcons color={color} name="plus-circle-outline" size={22} />,
      button: true,
      onPress: () => openSheet(addCategoryRef)
    }];

  }, [categories, t, openSheet]);

  const memberItems: MenuItem[] = useMemo(() => {
    if (!household) return [];
    return [...household.members.map(member => ({
      label: member.profile.firstName,
      display: member.isOwner ? t('owner') : t('member')
    })), {
      label: t('inviteMember'),
      icon: ({ color }: { color?: string }) => <MaterialCommunityIcons color={color} name="plus-circle-outline" size={22} />,
      button: true,
      onPress: () => openSheet(inviteRef)
    }]

  }, [household, t, openSheet])

  const limitsItems: MenuItem[] = useMemo(() => {

    const limits = expendingLimits?.map(limit => ({
      label: limit.name || '--',
      display: formatPrice(limit.amount),
      onPress: () => openSheet(addLimitRef, limit)
    })) || [];

    return [
      ...limits,
      {
        label: t('add'),
        icon: ({ color }: { color?: string }) => <MaterialCommunityIcons color={color} name="plus-circle-outline" size={22} />,
        button: true,
        onPress: () => openSheet(addLimitRef)
      }
    ]



  }, [expendingLimits, t, openSheet]);

  if (!household) return null;

  return (
    <View className="flex-1">
      <BackLayout title={household.name}>
        <View className="py-card">
          <View className="flex-col gap-card">
            <Section
              title={t('detail')}
              items={[{
                label: t('generalBalance'),
                display: summary ? formatPrice(summary.totalSpent).toString() : '--'
              }]}
            />
            <Section
              title={t('limits')}
              items={limitsItems}
            />
            <Section
              title={t('categories')}
              items={categoryItems}
            />
            <Section
              title={t('members')}
              items={memberItems}
            />
            <Section
              title={t('fixedPayments')}
              items={fixedPaymentsItems}
            />
            <Section
              title={t('settings')}
              items={[
                {
                  label: t('rename'),
                  onPress: () => openSheet(renameRef, { name: household.name, id: household.id })
                }
              ]}
            />
          </View>
          <View className="p-card mt-xl gap-md">
            <Button onPress={() => {
              if (member?.isOwner) {
                notificationService.error({text1: t('youCannotLeave')})
                return;
              }
              leaveConfirmRef.current?.expand()

            }} variant="destructive-fill">
              <Text>{t('leaveHousehold')}</Text>
            </Button>
            <Button onPress={() => deleteRef.current?.expand()} variant="destructive">
              <Text>{t('deleteHousehold')}</Text>
            </Button>
            <Button onPress={() => router.back()} variant="secondary">
              <Text>{t('cancel')}</Text>
            </Button>
          </View>
          <View className="min-h-[100px]" />
        </View>
      </BackLayout>
      <AddCategorySheet hhId={id} onClose={() => addCategoryRef.current?.close()} ref={addCategoryRef} />
      <AddLimitSheet hhId={id} onClose={() => addLimitRef.current?.close()} ref={addLimitRef} />
      <RenameSheet ref={renameRef} onClose={() => renameRef.current?.close()} />
      <InviteSheet ref={inviteRef} onClose={() => inviteRef.current?.close()} />
      <ConfirmSheet
        title={t('deleteHouseholdTitle', { household: household.name })}
        description={t('thisWillPermanently', { household: household.name })}
        onConfirm={handleDelete}
        ref={deleteRef}
        onCancel={() => deleteRef.current?.close()}
        destructive
        isLoading={isDeleting}
      />
      <ConfirmSheet
        title={t('leaveHouseholdTitle', { household: household.name })}
        description={t('leaveHouseholdDescription')}
        onConfirm={handleLeave}
        ref={leaveConfirmRef}
        onCancel={() => leaveConfirmRef.current?.close()}
        destructive
        isLoading={isLeaving}
      />
      <AddFixedPayment hhId={id} ref={fixedPaymentRef} onClose={() => fixedPaymentRef.current?.close()} />
    </View>
  );
}
