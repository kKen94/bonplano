declare module '*.png' {
  import type { ImageSourcePropType } from 'react-native';

  /** Metro turns the picture into what an `Image` reads. */
  const picture: ImageSourcePropType;
  export default picture;
}
