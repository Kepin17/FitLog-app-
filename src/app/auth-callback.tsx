import { Redirect } from 'expo-router';

/** Tujuan deep link balasan OAuth; tokennya sudah diproses di lib/google-auth, cukup kembali ke awal. */
export default function AuthCallback() {
  return <Redirect href="/" />;
}
