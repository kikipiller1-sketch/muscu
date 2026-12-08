import { TabList, TabSlot, Tabs, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SPACE, useColors } from '@/ui/theme';

/** Barre d'onglets pour l'aperçu web (sur iPhone, ce sont les onglets natifs). */
export default function WebTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <Bar>
          <TabTrigger name="index" href="/" asChild>
            <TabButton>Aujourd’hui</TabButton>
          </TabTrigger>
          <TabTrigger name="programme" href="/programme" asChild>
            <TabButton>Programme</TabButton>
          </TabTrigger>
          <TabTrigger name="repas" href="/repas" asChild>
            <TabButton>Repas</TabButton>
          </TabTrigger>
          <TabTrigger name="progres" href="/progres" asChild>
            <TabButton>Progrès</TabButton>
          </TabTrigger>
        </Bar>
      </TabList>
    </Tabs>
  );
}

function Bar(props: TabListProps) {
  const c = useColors();
  return <View {...props} style={[styles.bar, { backgroundColor: c.surface, borderTopColor: c.line }]} />;
}

function TabButton({ children, isFocused, ref: _ref, ...props }: TabTriggerSlotProps) {
  const c = useColors();
  return (
    <Pressable {...props} style={styles.item}>
      <Text style={{ color: isFocused ? c.blueText : c.muted, fontSize: 13, fontWeight: isFocused ? '700' : '500' }}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingBottom: SPACE.s },
  item: { flex: 1, alignItems: 'center', paddingVertical: SPACE.m },
});
