export interface PickedPlaceProps {
  readonly name: string;
  /** Where it is. Empty when nobody knows. */
  readonly about: string;
  readonly onChange: () => void;
}
