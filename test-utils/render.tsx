interface MainWrapperProps {
  children?: React.ReactNode;
}
export function MainWrapper({ children }: MainWrapperProps) {
  return (
    <>
      {children}
    </>

  );


}
