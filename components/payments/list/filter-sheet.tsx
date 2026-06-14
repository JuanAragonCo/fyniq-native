import { CommonSheet } from "@/components/common/common-sheet";
import { Button } from "@/components/common/ui/Button";
import { Input } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import { useKeyboard } from "@/modules/common/hooks/use-keyboard";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { forwardRef, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, View } from "react-native";
import { ChipSelect } from "./chip-select";
import { useListCategoryQ } from "@/modules/categories/hooks/query/list-category";
import { H2 } from "@/components/common/ui/Typography";
import { useFilterState } from "./filter-state";
import { useListFixedPaymentsQ } from "@/modules/fixed-payment/hooks/query/list-payments";

const REMOVE_KEY = 'remove'

function formatList<T extends { id: string, name: string }>(items: T[]) {
  return [
    {
      id: REMOVE_KEY,
      name: 'All'
    },
    ...items.map(item => ({
      id: item.id,
      name: item.name
    }))
  ]
}

interface FilterSheetProps {
  onClose: () => void;
}

export const FilterSheet = forwardRef<BottomSheet, FilterSheetProps>(function FilterSheet({ onClose }, ref) {
  const { t } = useTranslation('common', { keyPrefix: 'listPayments.filters' });
  const { showKeyboard } = useKeyboard();
  const { categories } = useListCategoryQ(null);
  const setFilters = useFilterState(s => s.setFilter);
  const filters = useFilterState(s => s.filters);
  const { fixedPayments } = useListFixedPaymentsQ(null);

  const [category, setCategory] = useState<string>(REMOVE_KEY);
  const [fixedPayment, setFixedPayment] = useState<string>(REMOVE_KEY);
  const [search, setSearch] = useState('');

  const reset = useCallback(() => {
    if (!filters) return;

    setCategory(filters.categoryId || REMOVE_KEY)
    setFixedPayment(filters.fixedPaymentId || REMOVE_KEY)
    setSearch(filters.search || '')
  }, [filters])

  useEffect(() => {
    reset();
  }, [reset]);

  const categoryChips = useMemo(() => {
    if (!categories?.length) return []
    return formatList(categories);
  }, [categories]);

  const fixedPaymentsChips = useMemo(() => {
    if (!fixedPayments?.length) return []
    return formatList(fixedPayments);
  }, [fixedPayments]);

  const handleFocus = () => showKeyboard('regular');

  const handleSubmit = () => {
    setFilters({
      categoryId: ((fixedPayment === null || fixedPayment === REMOVE_KEY) && category && category !== REMOVE_KEY) ? category : null,
      fixedPaymentId: fixedPayment && fixedPayment !== REMOVE_KEY ? fixedPayment : null,
      search
    })
    onClose();
  }

  const resetFilters = () => {
    setSearch('');
    setCategory(REMOVE_KEY);
    setFixedPayment(REMOVE_KEY);
  }

  const onCancel = () => {
    reset();
    onClose();
  }

  return (
    <CommonSheet onDismiss={Keyboard.dismiss} ref={ref}>
      <BottomSheetScrollView keyboardShouldPersistTaps="handled">
        <View className="px-4">
          <Input value={search} onChangeText={setSearch} onFocus={handleFocus} placeholder={t('search')} />
        </View>
        <View className="px-4 mt-2">
          <Text onPress={resetFilters} className="text-right underline font-[500]">{t('resetFilters')}</Text>
        </View>
        <View className="gap-2 mt-4 px-4">
          <H2>{t('category')}</H2>
          <ChipSelect values={categoryChips} onChange={i => setCategory(i.id)} value={category} />
        </View>
        <View className="gap-2 mt-4 px-4">
          <H2>{t('fixedPayments')}</H2>
          <ChipSelect values={fixedPaymentsChips} onChange={i => setFixedPayment(i.id)} value={fixedPayment} />
        </View>
        <View className="mt-6 gap-2">
          <Button onPress={handleSubmit}>
            <Text>{t('applyFilters')}</Text>
          </Button>
          <Button variant="ghost" onPress={onCancel}>
            <Text>{t('cancel')}</Text>
          </Button>
        </View>
        <KeyboardView minHeight={150} />
      </BottomSheetScrollView>
    </CommonSheet>
  );

});
