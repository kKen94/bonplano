import type { ImageSourcePropType } from 'react-native';
import type { IconName } from '@/models/icon-props.model';
import back from '../../assets/icons/back.png';
import bed from '../../assets/icons/bed.png';
import cup from '../../assets/icons/cup.png';
import door from '../../assets/icons/door.png';
import fork from '../../assets/icons/fork.png';
import glass from '../../assets/icons/glass.png';
import info from '../../assets/icons/info.png';
import landmark from '../../assets/icons/landmark.png';
import next from '../../assets/icons/next.png';
import open from '../../assets/icons/open.png';
import out from '../../assets/icons/out.png';
import shut from '../../assets/icons/shut.png';
import swap from '../../assets/icons/swap.png';
import sweet from '../../assets/icons/sweet.png';
import ticket from '../../assets/icons/ticket.png';
import undo from '../../assets/icons/undo.png';

/** The drawings as pictures, for the phones, which do not read their lines. `npm run pictures` makes them. */
export const ICON_FILES: Readonly<Record<IconName, ImageSourcePropType>> = {
  back,
  bed,
  cup,
  door,
  fork,
  glass,
  info,
  landmark,
  next,
  open,
  out,
  shut,
  swap,
  sweet,
  ticket,
  undo,
};
