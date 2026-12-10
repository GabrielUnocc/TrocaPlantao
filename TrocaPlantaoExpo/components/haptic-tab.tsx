import * as Haptics from 'expo-haptics';
import { Pressable, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';

// O ref do botão da aba tem outro tipo no expo-router; ele não é repassado ao Pressable
type TabBarButtonProps = Omit<React.ComponentProps<typeof Pressable>, 'style' | 'ref'> & {
  ref?: unknown;
  href?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: (e: React.MouseEvent<HTMLAnchorElement, MouseEvent> | GestureResponderEvent) => void;
  onPressIn?: ((e: GestureResponderEvent) => void) | null;
};

export function HapticTab({ ref: _ref, ...props }: TabBarButtonProps) {
  return (
    <Pressable
      {...props}
      onPressIn={(ev) => {
        if (process.env.EXPO_OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        props.onPressIn?.(ev);
      }}
    />
  );
}
