import type { ReactElement } from 'react';
import { View } from 'react-native';
import { Choices } from '@/components/choices';
import { Opener } from '@/components/opener';
import type { PickFieldProps } from '@/models/opener-props.model';
import { styles } from '@/styles/opener.styles';

/** One answer among many: the one that is picked, and the others when it is touched. */
export function PickField<Value extends string>(props: PickFieldProps<Value>): ReactElement {
  const { title, options, chosen, onChoose } = props;

  return (
    <Opener title={title} value={options.find(({ value }) => value === chosen)?.label ?? ''}>
      {close => (
        <View style={styles.under}>
          <Choices
            label={title}
            look="chips"
            options={options}
            chosen={[chosen]}
            onChoose={value => {
              onChoose(value);
              close();
            }}
          />
        </View>
      )}
    </Opener>
  );
}
