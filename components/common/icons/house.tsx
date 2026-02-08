import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"
const HouseIcon = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    {...props}
  >
    <Path
      fill={props.color || "#fff"}
      d="M12.54 3.198a.835.835 0 0 0-1.08 0l-9.166 7.777a.835.835 0 0 0-.098 1.174.835.835 0 0 0 1.174.097l.854-.722V18a2.777 2.777 0 0 0 2.778 2.777h10A2.777 2.777 0 0 0 19.779 18v-6.476l.851.722a.832.832 0 1 0 1.076-1.27L12.54 3.198ZM5.89 18V10.11l6.112-5.184 6.11 5.184V18a1.11 1.11 0 0 1-1.11 1.11h-1.667v-5.277c0-.767-.622-1.389-1.389-1.389h-3.889c-.767 0-1.389.622-1.389 1.39v5.277H7.002A1.11 1.11 0 0 1 5.89 18Zm4.445 1.11v-5h3.333v5h-3.333Z"
    />
  </Svg>
)
export default HouseIcon

