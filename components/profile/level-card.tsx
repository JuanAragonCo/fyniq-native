import { View } from "react-native";
import { H3, H4, Small } from "../common/ui/Typography";
import { WhiteCard } from "../common/white-card/white-card";
import { useTranslation } from "react-i18next";
import { Button } from "../common/ui/Button";
import { Text } from "../common/ui/Text";
import { LevelBar } from "../common/level-bar/level-bar";
import { useExpProfileQ } from "@/modules/profile/hooks/query/experience-profile";

interface LevelCardProps{
  showDetails: () => void;
}
export function LevelCard({showDetails}: LevelCardProps) {

  const { t } = useTranslation('common', { keyPrefix: 'profile' });
  const {profileExp} = useExpProfileQ();

  if (!profileExp) return null;


  return (
    <View className="px-card flex-col gap-sm">
      <H3 className="px-card">{t('yourFyniqLevel')}</H3>
      <WhiteCard>
        <View className="flex-row items-center justify-between">
          <H4 className="flex-1">Nivel {profileExp.level}</H4>
          <Small>{profileExp.experience}/{profileExp.experienceToNextLevel} XP</Small>
        </View>
        <LevelBar level={profileExp.level} progress={profileExp.progress} />
        <View className="flex-row items-center ">
          <Small className="flex-1">{t('youAreClose')}</Small>
          <Button onPress={showDetails} variant="link" size="sm" className="px-0">
            <Text className="underline">{t('seeDetails')}</Text>
          </Button>
        </View>
      </WhiteCard>
    </View>
  );
}
