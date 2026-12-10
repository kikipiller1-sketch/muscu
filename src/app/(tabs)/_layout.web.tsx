import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { TabList, TabSlot, Tabs, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SPACE, useColors } from '@/ui/theme';

/** Barre d'onglets pour l'aperçu web (sur iPhone, ce sont les onglets natifs). */
export default function WebTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <Bar>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="calendar-outline">Aujourd’hui</TabButton>
          </TabTrigger>
          <TabTrigger name="programme" href="/programme" asChild>
            <TabButton icon="barbell-outline">Programme</TabButton>
          </TabTrigger>
          <TabTrigger name="repas" href="/repas" asChild>
            <TabButton icon="restaurant-outline">Repas</TabButton>
          </TabTrigger>
          <TabTrigger name="progres" href="/progres" asChild>
            <TabButton icon="trending-up-outline">Progrès</TabButton>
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

function TabButton({ children, isFocused, icon, ref: _ref, ...props }: TabTriggerSlotProps & { icon: ComponentProps<typeof Ionicons>['name'] }) {
  const c = useColors();
  return (
    <Pressable {...props} style={styles.item}>
      <Ionicons name={icon} size={22} color={isFocused ? c.primaryText : c.muted} />
      <Text style={{ color: isFocused ? c.primaryText : c.muted, fontSize: 11, fontWeight: isFocused ? '700' : '500' }}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingBottom: SPACE.s },
  item: { flex: 1, alignItems: 'center', paddingTop: SPACE.s, paddingBottom: SPACE.xs, gap: 2 },
});
