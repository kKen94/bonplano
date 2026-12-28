export interface TextButtonProps {
  readonly label: string;
  /** What it is about, when its words alone do not say it to who hears them. */
  readonly about?: string;
  readonly onPress: () => void;
}
