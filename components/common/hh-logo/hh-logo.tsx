import { Image } from "expo-image";
import Placeholder from '../../../assets/images/house-placeholder.png';

interface HouseholdLogoProps {
  uri: string | null;
}
export function HouseholdLogo({uri}: HouseholdLogoProps) {
  return (
    <Image 
      style={{width: 120, height: 120, borderRadius: 60}}
      className="w-[32] h-[32] rounded-full border-2 border-foreground"
      source={uri ? {uri: uri} : Placeholder} 
    />
  );
}
