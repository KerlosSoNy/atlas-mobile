import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useSendOtpMutation, useVerifyOtpMutation } from '@/redux/slices/AuthSlice';
import { useDispatch } from 'react-redux';
import { resetAllApiState, type AppDispatch } from '@/redux/store';
import { clearSessionId, storeCustomerId, storeToken } from '@/lib/sessionStorage';
import { notifyAuthChanged } from '@/hooks/useIsSignedIn';
import { Toast } from '@/components/Toast';
import { PhoneInput } from '@/components/PhoneInput';
import { isValidPhone, toE164 } from '@/lib/phone';
import { messageOf, type ToastState } from '@/components/auth/authShared';
import { AuthField } from '@/components/auth/AuthField';
import { PrimaryButton } from '@/components/auth/PrimaryButton';

const RESEND_SECONDS = 120;
const OTP_LENGTH = 6;

/** Turns the phone value into E.164 (the field already emits E.164; this is a safety net). */
export function normalizePhone(raw: string): string {
  return toE164(raw);
}

interface LoginFormProps {
  /** Called after the token is stored and the API caches are reset. */
  onSuccess?: () => void;
}

/**
 * Sign-in / sign-up with a phone OTP. Copies ../atlas/src/components/login
 * (Login.tsx, SendOTP.tsx, OtpVerify.tsx): step 1 sends the code, step 2 checks it.
 */
export function LoginForm({ onSuccess }: LoginFormProps) {
  const { t } = useTranslation('auth');
  const dispatch = useDispatch<AppDispatch>();
  const [sendOtp, { isLoading: sending }] = useSendOtpMutation();
  const [verifyOtp, { isLoading: verifying }] = useVerifyOtpMutation();

  const [step, setStep] = useState<1 | 2>(1);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [toast, setToast] = useState<ToastState>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft]);

  const phoneForm = useFormik({
    initialValues: { name: '', phone: '' },
    validationSchema: Yup.object({
      name: Yup.string().trim(),
      phone: Yup.string()
        .required(t('phoneRequired'))
        .test('e164', t('validPhoneWithCode'), (v) => isValidPhone(v)),
    }),
    onSubmit: async (values, helpers) => {
      const phone = normalizePhone(values.phone);
      try {
        const res = await sendOtp({ phone }).unwrap();
        if (res.success) {
          helpers.setFieldValue('phone', phone, false);
          setSecondsLeft(RESEND_SECONDS);
          setStep(2);
        } else {
          helpers.setFieldError('phone', messageOf(res) ?? t('validPhoneWithCode'));
        }
      } catch (err) {
        helpers.setFieldError('phone', messageOf(err) ?? t('validPhoneWithCode'));
      }
    },
  });

  const otpForm = useFormik({
    initialValues: { code: '' },
    validationSchema: Yup.object({
      code: Yup.string()
        .required(t('otpRequired'))
        .matches(new RegExp(`^\\d{${OTP_LENGTH}}$`), t('otpMinLength')),
    }),
    onSubmit: async (values, helpers) => {
      const phone = normalizePhone(phoneForm.values.phone);
      const name = phoneForm.values.name.trim() || undefined;
      try {
        const res = await verifyOtp({ phone, code: values.code, name }).unwrap();
        const token = res.session?.token;
        if (res.success && token) {
          await storeToken(token, res.session?.expiresAt);
          if (res.session?.customerId) await storeCustomerId(String(res.session.customerId));
          await clearSessionId();
          resetAllApiState(dispatch);
          notifyAuthChanged();
          onSuccess?.();
          return;
        }
        if (res.success) {
          // Verified, but no account exists and no name was given: ask for the name.
          const msg = t('noAccountOrNameMissing');
          setToast({ message: msg, type: 'error' });
          helpers.resetForm();
          setStep(1);
          phoneForm.setFieldTouched('name', true, false);
          phoneForm.setFieldError('name', msg);
          return;
        }
        helpers.setFieldError('code', messageOf(res) ?? t('otpMinLength'));
      } catch (err) {
        helpers.setFieldError('code', messageOf(err) ?? t('otpMinLength'));
      }
    },
  });

  const resend = async () => {
    try {
      const res = await sendOtp({ phone: normalizePhone(phoneForm.values.phone) }).unwrap();
      if (res.success) {
        setSecondsLeft(RESEND_SECONDS);
        setToast({ message: t('otpResent'), type: 'success' });
      } else {
        setToast({ message: messageOf(res) ?? t('validPhoneWithCode'), type: 'error' });
      }
    } catch (err) {
      setToast({ message: messageOf(err) ?? t('validPhoneWithCode'), type: 'error' });
    }
  };

  const changeNumber = () => {
    otpForm.resetForm();
    setSecondsLeft(0);
    setStep(1);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <View className="w-full">
      {step === 1 ? (
        <View>
          <Text className="mb-2 text-start text-2xl font-bold text-ink">{t('loginTitle')}</Text>
          <Text className="mb-6 text-start text-base text-muted">{t('otpDescription')}</Text>

          <AuthField
            value={phoneForm.values.name}
            onChangeText={phoneForm.handleChange('name')}
            onBlur={() => phoneForm.setFieldTouched('name')}
            placeholder={t('namePlaceholder')}
            autoComplete="name"
            error={phoneForm.touched.name ? phoneForm.errors.name : undefined}
          />
          <View className="mb-4">
            <PhoneInput
              value={phoneForm.values.phone}
              onChangeText={(v) => phoneForm.setFieldValue('phone', v)}
              onBlur={() => phoneForm.setFieldTouched('phone')}
              placeholder={t('phonePlaceholder')}
              error={phoneForm.touched.phone ? phoneForm.errors.phone : undefined}
            />
          </View>

          <PrimaryButton
            label={sending ? t('sendingOtp') : t('sendOtp')}
            loading={sending}
            onPress={() => phoneForm.handleSubmit()}
          />
        </View>
      ) : (
        <View>
          <Text className="mb-2 text-start text-2xl font-bold text-ink">{t('verificationTitle')}</Text>
          <Text className="mb-3 text-start text-base text-muted">{t('enterOtpDescription')}</Text>

          <View className="mb-6 flex-row flex-wrap items-center">
            <Text className="text-base text-muted">{t('mobileNumberLabel')} </Text>
            {/* Phone numbers read left to right in Arabic too. */}
            <Text className="text-base font-semibold text-ink" style={{ writingDirection: 'ltr' }}>
              {phoneForm.values.phone}
            </Text>
            <Pressable accessibilityRole="button" onPress={changeNumber} className="ms-2">
              <Text className="text-base font-semibold text-primary">{t('change')}</Text>
            </Pressable>
          </View>

          <AuthField
            value={otpForm.values.code}
            onChangeText={(v) => otpForm.setFieldValue('code', v.replace(/\D/g, '').slice(0, OTP_LENGTH))}
            onBlur={() => otpForm.setFieldTouched('code')}
            placeholder={'•'.repeat(OTP_LENGTH)}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            center
            error={otpForm.touched.code ? otpForm.errors.code : undefined}
          />

          <View className="mb-6 flex-row flex-wrap items-center">
            <Text className="text-sm text-muted">{t('didNotGetOtp')} </Text>
            {secondsLeft > 0 ? (
              <Text className="text-sm text-muted">
                {t('resendOn')} {mm}:{ss}
              </Text>
            ) : (
              <Pressable accessibilityRole="button" onPress={resend} disabled={sending}>
                <Text className={`text-sm font-semibold text-primary ${sending ? 'opacity-60' : ''}`}>
                  {t('resendOtp')}
                </Text>
              </Pressable>
            )}
          </View>

          <PrimaryButton label={t('continue')} loading={verifying} onPress={() => otpForm.handleSubmit()} />

          <Text className="mt-4 text-center text-xs text-muted">{t('securityMessage')}</Text>
        </View>
      )}

      <Toast
        message={toast?.message ?? ''}
        type={toast?.type ?? 'success'}
        visible={!!toast}
        onVisibleChange={(v) => !v && setToast(null)}
      />
    </View>
  );
}
