import { MainWrapper } from '@/test-utils/render';
import { render, screen } from '@testing-library/react-native';
import { StepBar } from '../step-bar';
import { useSharedValue } from 'react-native-reanimated';

// eslint-disable-next-line @typescript-eslint/no-require-imports
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'))

function BarRender({ value }: { value: number }) {

  const sharedValue = useSharedValue(value);

  return (
    <MainWrapper>
      <StepBar value={sharedValue} />
    </MainWrapper>
  );

}

describe("StepBar component", () => {
  it('renders correctly when empty', () => {

    render(
      <BarRender value={0} />
    )

    expect(screen.toJSON()).toMatchSnapshot()

  })
  it('renders correctly when 50%', () => {

    render(
      <BarRender value={50} />
    )

    expect(screen.toJSON()).toMatchSnapshot()

  })
  it('renders correctly when full', () => {

    render(
      <BarRender value={100} />
    )

    expect(screen.toJSON()).toMatchSnapshot()

  })
});
