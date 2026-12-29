import { Image } from "expo-image";
import Placeholder from '../../../assets/images/house-placeholder.png';
import { appStyle } from '@/modules/common/consts/style';

interface HouseholdLogoProps {
  uri: string | null;
}
export function HouseholdLogo({uri}: HouseholdLogoProps) {
  return (
    <Image 
      style={{width: appStyle.size.householdLogo, height: appStyle.size.householdLogo, borderRadius: appStyle.radius.householdLogo}}
      className="w-size-compact h-size-compact rounded-full border-2 border-border"
      source={uri ? {uri: uri} : Placeholder} 
    />
  );
}
