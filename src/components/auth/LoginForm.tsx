import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useSendOtpMutation, useVerifyOtpMutation } from '@/redux/slices/AuthSlice';
import { useDispatch } from 'react-redux';
import { resetAllApiState, type AppDispatch } from '@/redux/store';
import { clearSessionId, storeCustomerId, storeToken } from '@/lib/sessionStorage';
import { notifyAuthChanged } from '@/hooks/useIsSignedIn';
import { Toast } from '@/components/Toast';
import { useThemeColors } from '@/lib/theme';

const RESEND_SECONDS = 120;
const OTP_LENGTH = 6;
const E164 = /^\+[1-9]\d{7,14}$/;

/**
 * Turns what the user typed into E.164, with Egypt as the default country
 * (the web uses libphonenumber with defaultCountry EG). "010..." → "+2010...".
 */
export function normalizePhone(raw: string): string {
  let v = raw.replace(/[\s\-().]/g, '');
  if (v.startsWith('00')) v = `+${v.slice(2)}`;
  else if (v.startsWith('0')) v = `+20${v.slice(1)}`;
  else if (v && !v.startsWith('+')) v = `+${v}`;
  return v;
}

/** Reads `message` from an API response body or an RTK Query error. */
function messageOf(value: unknown): string | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const obj = value as { message?: unknown; data?: unknown };
  if (typeof obj.message === 'string' && obj.message) return obj.message;
  if (obj.data && typeof obj.data === 'object') {
    const msg = (obj.data as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) return msg;
  }
  return undefined;
}

type ToastState = { message: string; type: 'success' | 'error' } | null;

interface FieldProps {
  value: string;
  onChangeText: (v: string) => void;
  onBlur: () => void;
  placeholder: string;
  error?: string;
  keyboardType?: 'default' | 'phone-pad' | 'number-pad';
  autoComplete?: 'name' | 'tel' | 'one-time-code';
  maxLength?: number;
  center?: boolean;
}

function Field({ error, center, ...props }: FieldProps) {
  const colors = useThemeColors();
  return (
    <View className="mb-4">
      <TextInput
        {...props}
        placeholderTextColor={colors.iconMuted}
        textContentType={
          props.autoComplete === 'tel'
            ? 'telephoneNumber'
            : props.autoComplete === 'one-time-code'
              ? 'oneTimeCode'
              : props.autoComplete === 'name'
                ? 'name'
                : 'none'
        }
        className={`h-12 rounded-xl border bg-background px-4 text-base text-ink ${
          error ? 'border-danger' : 'border-line'
        } ${center ? 'text-center tracking-[8px]' : 'text-start'}`}
      />
      {error ? <Text className="mt-1 text-start text-sm text-danger">{error}</Text> : null}
    </View>
  );
}

function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const off = loading || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={off}
      className={`h-12 flex-row items-center justify-center rounded-xl bg-primary ${off ? 'opacity-60' : ''}`}
    >
      {loading ? <View className="me-2"><ActivityIndicator color="#FFFFFF" /></View> : null}
      <Text className="text-base font-semibold text-white">{label}</Text>
    </Pressable>
  );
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
        .test('e164', t('validPhoneWithCode'), (v) => !!v && E164.test(normalizePhone(v))),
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
          await storeToken(token);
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

          <Field
            value={phoneForm.values.name}
            onChangeText={phoneForm.handleChange('name')}
            onBlur={() => phoneForm.setFieldTouched('name')}
            placeholder={t('namePlaceholder')}
            autoComplete="name"
            error={phoneForm.touched.name ? phoneForm.errors.name : undefined}
          />
          <Field
            value={phoneForm.values.phone}
            onChangeText={phoneForm.handleChange('phone')}
            onBlur={() => phoneForm.setFieldTouched('phone')}
            placeholder={t('phonePlaceholder')}
            keyboardType="phone-pad"
            autoComplete="tel"
            error={phoneForm.touched.phone ? phoneForm.errors.phone : undefined}
          />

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

          <Field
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
