import { Tabs } from "@/components/common/tabs";
import { TabItem } from "@/components/common/tabs/tab";
import { useListCategoryQ } from "@/modules/categories/hooks/query/list-category";
import { useListFixedPaymentsQ } from "@/modules/fixed-payment/hooks/query/list-payments";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ChipSelect } from "./chip-select";
import { ViewProps } from "react-native-svg/lib/typescript/fabric/utils";

export const REMOVE_KEY = 'remove'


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

export enum TabVals {
  Categories = 'categories',
  FixedPayments = 'fixedPayments',
}

function getProps(valueA: TabVals, valueB: TabVals) : ViewProps {

  const commons = {className: 'absolute w-full'}
  if (valueA === valueB) return commons;


  return {
    ...commons,
    style: {
      opacity: 0,
      pointerEvents: 'none'
    },
  }


}

interface FilterTabsProps<I extends string> {
  tab: I,
  onChangeTab: (newTab: TabItem<I>) => void;
  onChangeCategory: (categoryId: string) => void
  onChangeFixedPayment: (fixedPaymentId: string) => void
  fixedPayment: string;
  category: string;
}
export function FilterTabs({
  tab,
  onChangeTab,
  onChangeCategory,
  onChangeFixedPayment,
  category,
  fixedPayment
}: FilterTabsProps<TabVals>) {
  const [maxHeight, setMaxHeight] = useState(0);
  const { t } = useTranslation('common', { keyPrefix: 'listPayments.filters' });
  const { fixedPayments } = useListFixedPaymentsQ(null);
  const { categories } = useListCategoryQ(null);
  const viewRefs = useRef<(View | null)[]>([]);

  useLayoutEffect(() => {
    const views = viewRefs.current;
    
    for (const view of views) {
      if (!view) continue;
      const rect = view.getBoundingClientRect();
      setMaxHeight(val => Math.max(val, rect.height))
    }
  }, [viewRefs]);

  const tabs = useMemo(() => {
    return [
      {
        id: TabVals.Categories,
        label: t('categories')
      },
      {
        id: TabVals.FixedPayments,
        label: t('fixedPayments')
      },
    ]
  }, [t]);

  const categoryChips = useMemo(() => {
    if (!categories?.length) return []
    return formatList(categories);
  }, [categories]);

  const fixedPaymentsChips = useMemo(() => {
    if (!fixedPayments?.length) return []
    return formatList(fixedPayments);
  }, [fixedPayments]);

  return (
    <>
      <Tabs value={tab} onChange={onChangeTab} tabs={tabs} />
      <View style={{ height: maxHeight }}>
        <View ref={r => {viewRefs.current = [...viewRefs.current, r]}} {...getProps(tab, TabVals.FixedPayments)}>
          <ChipSelect values={fixedPaymentsChips} onChange={i => onChangeFixedPayment(i.id)} value={fixedPayment} />
        </View>
        <View ref={r => {viewRefs.current = [...viewRefs.current, r]}} {...getProps(tab, TabVals.Categories)}>
          <ChipSelect values={categoryChips} onChange={i => onChangeCategory(i.id)} value={category} />
        </View>
      </View>
    </>
  );
}
