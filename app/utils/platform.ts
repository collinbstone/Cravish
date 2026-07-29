import { Platform, Dimensions } from 'react-native';

export const isWeb = Platform.OS === 'web';
export const isMobile = !isWeb;

export const getResponsiveValue = <T,>(mobileValue: T, webValue: T): T => {
  return isWeb ? webValue : mobileValue;
};

export const getWindowWidth = (): number => {
  if (isWeb && typeof window !== 'undefined') {
    return window.innerWidth;
  }
  return Dimensions.get('window').width;
};

export const getWindowHeight = (): number => {
  if (isWeb && typeof window !== 'undefined') {
    return window.innerHeight;
  }
  return Dimensions.get('window').height;
};

export const getMaxContentWidth = (): number => {
  const width = getWindowWidth();
  if (width > 1200) return 800;
  if (width > 768) return 600;
  return width - 32;
};
