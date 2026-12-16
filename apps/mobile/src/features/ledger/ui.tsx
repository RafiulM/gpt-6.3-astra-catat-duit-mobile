import { useState, type ComponentProps, type ReactNode } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
  type ViewStyle,
  type TextStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  type LucideIcon,
} from "lucide-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Text } from "@/components/ui/text";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { asDate, dayKey, kindName, type Filter } from "./model";

export const green = "#046747",
  lime = "#D2FF67",
  ink = "#021F20",
  white = "#FFFFFF",
  mint = "#CDF9CF";
const light = {
  bg: white,
  ink,
  muted: "#475958",
  soft: "#F7F6F3",
  line: "#ECE6DD",
  accent: green,
  selected: "#D5F9DF",
  red: "#C71E31",
  edge: "#C4D0CE",
};
const dark = {
  bg: "#0D1918",
  ink: "#F0FCF6",
  muted: "#B2C5C2",
  soft: "#1C302D",
  line: "#2C4540",
  accent: "#86EDB6",
  selected: "#174633",
  red: "#FF9399",
  edge: "#44645F",
};
export function usePalette() {
  return useColorScheme().colorScheme === "dark" ? dark : light;
}
export function Txt({
  children,
  size = 14,
  bold = false,
  color,
  style,
  fit = false,
  ...props
}: ComponentProps<typeof Text> & {
  size?: number;
  bold?: boolean;
  fit?: boolean;
  color?: string;
  style?: TextStyle;
}) {
  const p = usePalette();
  return (
    <Text
      {...props}
      numberOfLines={fit ? 1 : props.numberOfLines}
      adjustsFontSizeToFit={fit}
      style={{
        fontSize: size,
        lineHeight: Math.ceil(size * 1.28),
        fontWeight: bold ? "700" : "500",
        letterSpacing: size > 19 ? -0.65 : 0,
        color: color ?? p.ink,
        ...style,
      }}
    >
      {children}
    </Text>
  );
}
export function Row({
  children,
  gap = 10,
  style,
}: {
  children: ReactNode;
  gap?: number;
  style?: ViewStyle;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap, ...style }}>
      {children}
    </View>
  );
}
export const spread: ViewStyle = { justifyContent: "space-between" };
export const center: ViewStyle = {
  justifyContent: "center",
  alignItems: "center",
};
export function Sheet({
  children,
  footer,
  sticky,
}: {
  children: ReactNode;
  footer?: ReactNode;
  sticky?: ReactNode;
}) {
  const p = usePalette();
  return (
    <SafeAreaView style={{ backgroundColor: p.bg, flex: 1 }}>
      <View
        style={{ flex: 1, width: "100%", maxWidth: 600, alignSelf: "center" }}
      >
        {sticky}
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 14,
            paddingBottom: 24,
            gap: 16,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {children}
        </ScrollView>
        {footer}
      </View>
    </SafeAreaView>
  );
}
export function Back({ back, title }: { back: () => void; title: string }) {
  const p = usePalette();
  return (
    <Row gap={12}>
      <Round label="Kembali" onPress={back}>
        <ArrowLeft size={20} color={p.ink} />
      </Round>
      <Txt size={20} bold>
        {title}
      </Txt>
    </Row>
  );
}
export function Action({
  label,
  onPress,
  disabled = false,
  bright = false,
  icon: Icon,
  testID,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  bright?: boolean;
  icon?: LucideIcon;
  testID?: string;
}) {
  const color = bright ? ink : white;
  return (
    <Button
      testID={testID}
      accessibilityLabel={label}
      style={{
        backgroundColor: bright ? lime : green,
        borderRadius: 12,
        minHeight: 50,
      }}
      onPress={onPress}
      disabled={disabled}
    >
      {Icon && <Icon color={color} size={19} />}
      <Txt color={color} bold size={16}>
        {label}
      </Txt>
    </Button>
  );
}
export function LinkText({
  label,
  onPress,
  danger,
  icon: Icon,
}: {
  label: string;
  onPress: () => void;
  danger?: boolean;
  icon?: LucideIcon;
}) {
  const p = usePalette(),
    color = danger ? p.red : p.accent;
  return (
    <Pressable
      accessibilityLabel={label}
      role="button"
      hitSlop={6}
      onPress={onPress}
      style={{ minHeight: 36, ...center, flexDirection: "row", gap: 6 }}
    >
      {Icon && <Icon size={17} color={color} />}
      <Txt bold color={color}>
        {label}
      </Txt>
    </Pressable>
  );
}
export function Round({
  children,
  onPress,
  label,
  style,
}: {
  children: ReactNode;
  onPress: () => void;
  label: string;
  style?: ViewStyle;
}) {
  const p = usePalette();
  return (
    <Pressable
      role="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        borderRadius: 24,
        backgroundColor: p.soft,
        ...center,
        ...style,
      }}
    >
      {children}
    </Pressable>
  );
}
export function Field({
  label,
  id,
  children,
  ...props
}: ComponentProps<typeof Input> & { label: string; id: string }) {
  const p = usePalette();
  return (
    <View style={{ gap: 9 }}>
      <Label style={{ color: p.ink }} nativeID={id + "-label"}>
        {label}
      </Label>
      <View>
        <Input
          aria-labelledby={id + "-label"}
          accessibilityLabel={label}
          testID={id}
          placeholderTextColor={p.muted}
          selectionColor={p.accent}
          {...props}
          style={[
            {
              height: 50,
              borderRadius: 12,
              borderColor: p.edge,
              backgroundColor: p.bg,
              color: p.ink,
              paddingRight: children ? 48 : 12,
            },
            props.style,
          ]}
        />
        {children}
      </View>
    </View>
  );
}
export function Segment<T extends string>({
  items,
  value,
  select,
}: {
  items: readonly (readonly [T, string])[];
  value: T;
  select: (value: T) => void;
}) {
  const p = usePalette();
  return (
    <Row
      gap={0}
      style={{ padding: 4, borderRadius: 13, backgroundColor: p.soft }}
    >
      {items.map(([id, label]) => (
        <Pressable
          key={id}
          role="button"
          accessibilityLabel={label}
          accessibilityState={{ selected: id === value }}
          onPress={() => select(id)}
          style={{
            ...center,
            flex: 1,
            borderRadius: 11,
            height: 44,
            paddingHorizontal: 4,
            backgroundColor: id === value ? p.bg : "transparent",
            borderColor: id === value ? p.line : "transparent",
            borderWidth: 1,
          }}
        >
          <Txt
            fit
            size={14}
            color={id === value ? p.accent : p.ink}
            bold={id === value}
          >
            {label}
          </Txt>
        </Pressable>
      ))}
    </Row>
  );
}
export function Kinds({
  value,
  select,
}: {
  value: Filter;
  select: (v: Filter) => void;
}) {
  return (
    <Segment
      items={(["all", "out", "in"] as const).map(
        (k) => [k, kindName[k]] as const,
      )}
      value={value}
      select={select}
    />
  );
}
export function Pill({
  label,
  selected,
  onPress,
  grow = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  grow?: boolean;
}) {
  const p = usePalette();
  return (
    <Pressable
      role="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={{
        ...center,
        flex: grow ? 1 : undefined,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: grow ? 3 : 12,
        minHeight: 44,
        backgroundColor: selected ? p.selected : p.bg,
        borderColor: selected ? p.accent : p.line,
      }}
      onPress={onPress}
    >
      <Txt fit size={12} color={selected ? p.accent : p.ink}>
        {label}
      </Txt>
    </Pressable>
  );
}
export function DateField({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
}) {
  const p = usePalette();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  return (
    <View style={{ flex: 1, minHeight: 76, gap: 9 }}>
      <Txt>{label}</Txt>
      <Pressable
        role="button"
        accessibilityLabel={label + " " + value}
        onPress={() => {
          setDraft(value);
          setOpen(true);
        }}
      >
        <Row
          style={{
            ...spread,
            borderWidth: 1,
            borderRadius: 12,
            borderColor: p.edge,
            height: 50,
            paddingHorizontal: 12,
          }}
        >
          <Txt size={16} fit style={{ flexShrink: 1 }}>
            {value.split("-").reverse().join("/")}
          </Txt>
          <CalendarDays color={p.ink} size={17} />
        </Row>
      </Pressable>
      {open && Platform.OS === "ios" && (
        <Modal
          transparent
          animationType="slide"
          visible
          onRequestClose={() => setOpen(false)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "#001B2070",
              justifyContent: "flex-end",
            }}
          >
            <View
              style={{
                backgroundColor: p.bg,
                borderTopLeftRadius: 22,
                borderTopRightRadius: 22,
                padding: 20,
                paddingBottom: 36,
              }}
            >
              <Row style={spread}>
                <LinkText label="Batal" onPress={() => setOpen(false)} />
                <Txt bold>{label}</Txt>
                <LinkText
                  label="Pilih"
                  onPress={() => {
                    change(draft);
                    setOpen(false);
                  }}
                />
              </Row>
              <DateTimePicker
                mode="date"
                display="spinner"
                value={asDate(draft)}
                locale="id-ID"
                onValueChange={(_, date) => setDraft(dayKey(date))}
              />
            </View>
          </View>
        </Modal>
      )}
      {open && Platform.OS !== "ios" && (
        <DateTimePicker
          mode="date"
          value={asDate(value)}
          display="default"
          onDismiss={() => setOpen(false)}
          onValueChange={(_, date) => {
            change(dayKey(date));
            setOpen(false);
          }}
        />
      )}
    </View>
  );
}
export function Menu({
  icon,
  title,
  sub,
  onPress,
  right,
}: {
  icon?: ReactNode;
  title: string;
  sub?: string;
  onPress: () => void;
  right?: ReactNode;
}) {
  const p = usePalette();
  return (
    <Pressable role="button" accessibilityLabel={title} onPress={onPress}>
      <Row
        gap={12}
        style={{
          paddingVertical: 13,
          borderBottomWidth: 1,
          borderColor: p.line,
          minHeight: 64,
        }}
      >
        {icon}
        <View style={{ flex: 1, gap: 4 }}>
          <Txt size={16}>{title}</Txt>
          {sub && <Txt color={p.muted}>{sub}</Txt>}
        </View>
        {right ?? <ChevronRight size={17} color={p.ink} />}
      </Row>
    </Pressable>
  );
}
export function Pair({ label, value }: { label: string; value: string }) {
  const p = usePalette();
  return (
    <Row style={spread}>
      <Txt color={p.muted}>{label}</Txt>
      <Txt bold style={{ flexShrink: 1, textAlign: "right" }}>
        {value}
      </Txt>
    </Row>
  );
}
export function Info({ children }: { children: ReactNode }) {
  const p = usePalette();
  return (
    <View style={{ padding: 16, backgroundColor: p.soft, borderRadius: 14 }}>
      <Txt style={{ lineHeight: 21 }}>{children}</Txt>
    </View>
  );
}
