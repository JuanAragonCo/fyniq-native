import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"
const SignOutIcon = (props: SvgProps) => (
  <Svg
    width={18}
    height={18}
    viewBox="0 0 18 18"
    fill="none"
    {...props}
  >
    <Path
      fill={props.color || "#fff"}
      d="M16.294 9.31a.7.7 0 0 0 0-.993l-3.75-3.753a.703.703 0 0 0-.993.993l2.548 2.549-7.209.003a.701.701 0 0 0-.703.703c0 .39.313.703.703.703h7.21l-2.55 2.548a.703.703 0 0 0 .993.993l3.75-3.746ZM6.42 3.656c.39 0 .703-.313.703-.703a.701.701 0 0 0-.703-.703H4.078A2.578 2.578 0 0 0 1.5 4.828v7.968a2.578 2.578 0 0 0 2.578 2.578H6.42c.39 0 .703-.314.703-.703a.701.701 0 0 0-.703-.703H4.078a1.171 1.171 0 0 1-1.172-1.172V4.828c0-.648.524-1.172 1.172-1.172H6.42Z"
    />
  </Svg>
)
export default SignOutIcon

