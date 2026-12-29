import { CommonSheet } from "@/components/common/common-sheet";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { CInput } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import { useKeyboard } from "@/modules/common/hooks/use-keyboard";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { useUpdateProfileM } from "@/modules/profile/hooks/mutation/update-profile";
import { useExpProfileQ } from "@/modules/profile/hooks/query/experience-profile";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard, View } from "react-native";
import { z } from "zod";

const schema = z.object({
  firstName: z.string().nonempty(),
  lastName: z.string().nonempty(),
})

interface EditProfileProps {
  onClose: () => void;
}

export const EditProfileSheet = forwardRef<BottomSheet, EditProfileProps>(function EditProfileSheet({ onClose }, ref) {
  const { t } = useTranslation('common', { keyPrefix: 'editProfile' });
  const { profileExp } = useExpProfileQ();
  const { handleSubmit, control, setValue } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: profileExp?.user.firstName || '',
      lastName: profileExp?.user.lastName || '',
    }
  });
  const { showKeyboard } = useKeyboard();
  const { updateProfile } = useUpdateProfileM();

  useEffect(() => {

    setValue('firstName', profileExp?.user.firstName || '')
    setValue('lastName', profileExp?.user.lastName || '')

  }, [setValue, profileExp]);

  const onSubmit = (data: z.infer<typeof schema>) => {
    updateProfile({
      firstName: data.firstName,
      lastName: data.lastName
    }).catch(err => console.error({err}));
    handleClose();
  }

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  }



  return (
    <CommonSheet onDismiss={() => Keyboard.dismiss()} ref={ref}>
      <BottomSheetView>
        <SheetHeader onClose={handleClose} title={t('profile')} />
        <View className="p-card">
          <View className="flex-col gap-sm">
            <CInput onFocus={() => showKeyboard('regular')} name="firstName" control={control} label="First Name" />
            <CInput onFocus={() => showKeyboard('regular')} name="lastName" control={control} label="Last Name" />
            <Button onPress={handleSubmit(onSubmit)}>
              <Text>{t('save')}</Text>
            </Button>
          </View>
        </View>
        <KeyboardView minHeight={100} />
      </BottomSheetView>
    </CommonSheet>
  );

});
