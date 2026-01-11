import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { H1 } from '../ui/Typography';
import { useEffect, useRef } from 'react';
import { useSelectorState } from './state';
import { Button } from '../ui/Button';
import { Text } from '../ui/Text';

interface SelectorModalProps {
  id: string;
}
export function SelectorModal({id}: SelectorModalProps) {

  const ref = useRef<BottomSheet>(null);
  const setRef = useSelectorState(s => s.setRef);
  const onChangeMap = useSelectorState(s => s.changeMap);
  const onChange = onChangeMap[id]
  const valuesMap = useSelectorState(s => s.valuesMap);
  const values = valuesMap[id] || [];

  useEffect(() => {
    if (!ref.current) return;
    setRef('mockId', ref);
  }, [setRef]);

  return (
    <BottomSheet enablePanDownToClose ref={ref}>
      <BottomSheetView>
        <H1>bottom sheet</H1>
        {values.map(v => (
        <Button key={v} onPress={() => {
            onChange(v);
            ref.current?.close();
          }}>
            <Text>{v}</Text>
          </Button>
        ))}
      </BottomSheetView>
    </BottomSheet>
  );

}
