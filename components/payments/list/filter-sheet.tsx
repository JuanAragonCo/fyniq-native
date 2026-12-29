import { CommonSheet } from "@/components/common/common-sheet";
import { Button } from "@/components/common/ui/Button";
import { Input } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import { useKeyboard } from "@/modules/common/hooks/use-keyboard";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { forwardRef, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, View } from "react-native";
import { H2 } from "@/components/common/ui/Typography";
import { useFilterState } from "./filter-state";
import { FilterTabs, REMOVE_KEY, TabVals } from "./filter-tabs";




interface FilterSheetProps {
  onClose: () => void;
}

export const FilterSheet = forwardRef<BottomSheet, FilterSheetProps>(function FilterSheet({ onClose }, ref) {
  const { t } = useTranslation('common', { keyPrefix: 'listPayments.filters' });
  const { showKeyboard } = useKeyboard();
  const setFilters = useFilterState(s => s.setFilter);
  const filters = useFilterState(s => s.filters);
  const [tab, setTab] = useState(TabVals.Categories);

  const [category, setCategory] = useState<string>(REMOVE_KEY);
  const [fixedPayment, setFixedPayment] = useState<string>(REMOVE_KEY);
  const [search, setSearch] = useState('');


  const reset = useCallback(() => {
    if (!filters) return;

    setCategory(filters.categoryId || REMOVE_KEY)
    setFixedPayment(filters.fixedPaymentId || REMOVE_KEY)
    setSearch(filters.search || '')

    setTab(
      filters.fixedPaymentId ? TabVals.FixedPayments : TabVals.Categories
    )
  }, [filters])

  useEffect(() => {
    reset();
  }, [reset]);


  const handleFocus = () => showKeyboard('regular');

  const handleSubmit = () => {

    if (tab === TabVals.Categories) {
      setFilters({
        categoryId: category && category !== REMOVE_KEY ? category : null,
        fixedPaymentId: null,
        search
      })
    } else {
      setFilters({
        categoryId: null,
        fixedPaymentId: fixedPayment && fixedPayment !== REMOVE_KEY ? fixedPayment : null,
        search
      });
    }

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
    <CommonSheet enablePanDownToClose onDismiss={Keyboard.dismiss} ref={ref}>
      <BottomSheetScrollView keyboardShouldPersistTaps="handled">
        <View className="px-card">
          <Input value={search} onChangeText={setSearch} onFocus={handleFocus} placeholder={t('search')} />
        </View>
        <View className="px-card mt-sm">
          <Text onPress={resetFilters} className="text-right underline font-medium">{t('resetFilters')}</Text>
        </View>
        <View className="mt-sm px-card gap-card">
          <H2>{t('filterBy')}</H2>
          <FilterTabs
            tab={tab}
            onChangeTab={t => setTab(t.id)}
            onChangeCategory={setCategory}
            onChangeFixedPayment={setFixedPayment}
            fixedPayment={fixedPayment}
            category={category}
          />
        </View>
        <View className="mt-lg gap-sm px-card">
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
