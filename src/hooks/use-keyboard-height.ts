import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/** Tinggi keyboard saat tampil (0 bila tertutup). Android edge-to-edge tidak meresize jendela, jadi dihitung manual. */
export function useKeyboardHeight() {
  const [h, setH] = useState(0);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const a = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) => setH(e.endCoordinates.height));
    const b = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setH(0));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);
  return h;
}
