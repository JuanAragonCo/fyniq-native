import { H1, Muted, P } from "@ui/Typography";
import { Button } from "@ui/Button";
import { Input } from "@ui/Input";
import { Text } from "@ui/Text";
import { View } from "react-native";
import { useMemo, useState } from "react";
import { useLoginM } from "@/modules/auth/hook/mutations";
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';

interface LoginForm {
  email: string;
  password: string;
}

const schema = z.object({
  email: z.string().email(),
  password: z.string().nonempty()
})

export function LoginPage() {
  const { login, isPending } = useLoginM();
  const [error, setError] = useState("");
  const { handleSubmit, control, formState: { errors } } = useForm<LoginForm>({
    defaultValues: {
      email: '',
      password: ''
    },
    resolver: zodResolver(schema)

  })
  const { height } = useReanimatedKeyboardAnimation();
  const [cHeight, setCHeight] = useState(0);

  const phStyles = useAnimatedStyle(() => ({
    height: Math.max(Math.abs(height.value) + 16, cHeight / 3),
  }));

  const formError = useMemo(() => {
    const items = Object.values(errors);

    for (const item of items) {
      if (typeof item !== 'object' || item === null) continue;

      if ("message" in item && typeof item.message === "string") {
        return item.message;
      } else {
        Object.values(item).forEach(i => {
          items.push(i)
        })

      }

    }

    return ""
  }, [errors]);

  const handleLogin = (data: LoginForm) => {
    login({
      email: data.email,
      password: data.password,
      setState: () => {
        console.log("updateState")
      }
    }).catch((err) => {
      console.log(err)
      setError("Email or password are incorrect")
    });
  }

  return (
    <View onLayout={e => setCHeight(e.nativeEvent.layout.height)} className="flex-1 bg-white">
      <View className="flex-col justify-end flex-1">
        <View>
          <View className="flex-col gap-2">
            <H1 className="text-center">Households</H1>
            <P className="text-center">Keep control of your <Muted>household&#39;s</Muted> financials</P>
          </View>
          <View className="flex-col gap-4 my-8 px-4">
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <Input placeholder="Email" value={field.value} onChangeText={field.onChange} keyboardType="email-address" />
              )}
            />
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <Input placeholder="Password" value={field.value} onChangeText={field.onChange} secureTextEntry />
              )}
            />
            <Button disabled={isPending} onPress={handleSubmit(handleLogin)}>
              <Text>{isPending ? 'Loading...' : 'Log in'}</Text>
            </Button>
            {!!(error || formError) && (
              <P className="text-red-600 text-center">{formError || error}</P>
            )}
          </View>
        </View>
      </View>
      <Animated.View style={phStyles} />
    </View>
  );
}
