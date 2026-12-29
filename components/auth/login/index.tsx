import { H1, P } from "@ui/Typography";
import { Button } from "@ui/Button";
import { Text } from "@ui/Text";
import { View } from "react-native";
import { useMemo, useState } from "react";
import { useLoginM } from "@/modules/auth/hook/mutations";
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import { CInput } from "@/components/common/ui/Input";
import { useTranslation } from "react-i18next";
import { TFunction } from "i18next";
import { Card } from "@/components/common/card";
import { logger } from "@/modules/common/services/logger.service";
import _ from "lodash";

interface LoginForm {
  email: string;
  password: string;
}

const getSchema = (t: TFunction) => z.object({
  email: z.string().email(t('invalidEmailError')),
  password: z.string().nonempty(t('emptyPasswordError'))
})

export function LoginPage() {
  const { t } = useTranslation('common', { keyPrefix: 'login' })
  const { login, isPending } = useLoginM();
  const [error, setError] = useState("");
  const schema = useMemo(() => getSchema(t), [t]);
  const { handleSubmit, control, formState: { errors } } = useForm<LoginForm, unknown, LoginForm>({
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
    }).catch((error) => {
      const responseError = _.get(error, 'response.data.message')
      logger.debug(`There was an error logging in: ${responseError}`);
      setError(t('wrongPasswordError'))
    });
  }

  return (
    <View onLayout={e => setCHeight(e.nativeEvent.layout.height)} className="flex-1">
      <View className="flex-col justify-end flex-1 p-card gap-card">
        <Card>
          <View className="flex-col gap-sm">
            <H1 className="text-center">Fyniq</H1>
            <P className="text-center">{t('keepControl')}</P>
          </View>
          <View className="flex-col gap-card py-card px-card">
            <CInput
              label={t('email')}
              name="email"
              control={control}
              placeholder={t('email')}
              keyboardType="email-address"
            />
            <CInput
              label={t('password')}
              name="password"
              control={control}
              placeholder={t('password')}
              secureTextEntry
            />
            {!!(error || formError) && (
              <P className="text-red-600 text-center">{formError || error}</P>
            )}
          </View>
          <View className="mt-xl gap-md">
            <Button disabled={isPending} onPress={handleSubmit(handleLogin)}>
              <Text>{isPending ? t('loading') : t('logIn')}</Text>
            </Button>
            <P className="text-center">or <Text>Request Access</Text></P>
          </View>
        </Card>
      </View>
      <Animated.View style={phStyles} />
    </View>
  );
}
