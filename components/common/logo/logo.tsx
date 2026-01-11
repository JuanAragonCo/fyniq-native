import { Image } from "react-native";
import FiniqLogo from '../../../assets/images/finiq-logo.png';

interface LogoProps {
  size: number;
}
export function Logo({size = 408} : LogoProps) {

  const height = size * 3/2;

  return(
    <Image style={{width: size, height}} source={FiniqLogo} />
  );
}
