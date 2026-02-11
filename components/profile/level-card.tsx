import { View } from "react-native";
import { H3, H4, Small } from "../common/ui/Typography";
import { WhiteCard } from "../common/white-card/white-card";
import { useTranslation } from "react-i18next";
import { Button } from "../common/ui/Button";
import { Text } from "../common/ui/Text";
import { LevelBar } from "../common/level-bar/level-bar";

export function LevelCard() {

  const { t } = useTranslation('common', { keyPrefix: 'profile' });


  return (
    <View className="px-4 flex-col gap-2">
      <H3 className="px-4">{t('yourFyniqLevel')}</H3>
      <WhiteCard>
        <View className="flex-row items-center justify-between">
          <H4 className="flex-1">Nivel 4 — Gestor en crecimiento</H4>
          <Small>1,420/2,000 XP</Small>
        </View>
        <LevelBar progress={0.6} />
        <View className="flex-row items-center ">
          <Small className="flex-1">{t('youAreClose')}</Small>
          <Button variant="link" size="sm" className="px-0">
            <Text className="underline">{t('seeDetails')}</Text>
          </Button>
        </View>
      </WhiteCard>
    </View>
  );
}
