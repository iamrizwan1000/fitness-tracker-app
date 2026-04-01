import type { LottieViewProps } from 'lottie-react-native';

/**
 * Static requires so Metro can bundle Lottie JSON per slide.
 */
export function getWelcomeLottieSource(slideId: string): LottieViewProps['source'] {
  switch (slideId) {
    case '1':
      return require('../../assets/lottie/welcome-1.json');
    case '2':
      return require('../../assets/lottie/welcome-2.json');
    case '3':
      return require('../../assets/lottie/welcome-3.json');
    default:
      return require('../../assets/lottie/welcome-1.json');
  }
}
